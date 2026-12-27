import AVFoundation
import ExpoModulesCore

public final class NudgeVoiceModule: Module {
  private var engine: AVAudioEngine?
  private var installed = false

  public func definition() -> ModuleDefinition {
    Name("NudgeVoice")
    Events("samples")
    AsyncFunction("start") {
      do {
        try self.begin()
      } catch {
        self.end()
        throw error
      }
    }.runOnQueue(.main)
    AsyncFunction("stop") { self.end() }.runOnQueue(.main)
    OnAppEntersBackground { self.end() }
    OnDestroy { self.end() }
  }

  private func begin() throws {
    end()
    let session = AVAudioSession.sharedInstance()
    guard session.recordPermission == .granted else {
      throw NSError(domain: "NudgeVoice", code: 1)
    }
    let engine = AVAudioEngine()
    self.engine = engine
    try session.setCategory(.playAndRecord, mode: .voiceChat, options: [.defaultToSpeaker, .allowBluetooth])
    try session.setActive(true)
    let input = engine.inputNode
    try input.setVoiceProcessingEnabled(true)
    let hardware = input.outputFormat(forBus: 0)
    guard hardware.sampleRate > 0, hardware.channelCount > 0,
          let mono = AVAudioFormat(commonFormat: .pcmFormatInt16, sampleRate: 16000, channels: 1, interleaved: false),
          let converter = AVAudioConverter(from: hardware, to: mono) else {
      throw NSError(domain: "NudgeVoice", code: 2)
    }
    input.installTap(onBus: 0, bufferSize: 2048, format: hardware) { [weak self, weak engine] buffer, _ in
      let capacity = AVAudioFrameCount(ceil(Double(buffer.frameLength) * 16000 / hardware.sampleRate)) + 32
      guard let output = AVAudioPCMBuffer(pcmFormat: mono, frameCapacity: capacity) else { return }
      var consumed = false
      var error: NSError?
      converter.convert(to: output, error: &error) { _, status in
        if consumed {
          status.pointee = .noDataNow
          return nil
        }
        consumed = true
        status.pointee = .haveData
        return buffer
      }
      guard error == nil, output.frameLength > 0, let data = output.int16ChannelData else { return }
      let bytes = ArrayBuffer.copy(of: data[0], count: Int(output.frameLength) * 2)
      DispatchQueue.main.async { [weak self, weak engine] in
        guard let self, let engine, self.engine === engine else { return }
        self.sendEvent("samples", ["audio": bytes])
      }
    }
    installed = true
    try engine.start()
  }

  private func end() {
    guard let engine else { return }
    self.engine = nil
    if installed { engine.inputNode.removeTap(onBus: 0) }
    installed = false
    engine.stop()
    try? AVAudioSession.sharedInstance().setCategory(.playback, mode: .default)
  }
}
