Pod::Spec.new do |s|
  s.name = 'NudgeVoice'
  s.version = '1.0.0'
  s.summary = 'Voice-processed microphone input for practice'
  s.author = 'Nudge'
  s.homepage = 'https://github.com/sksingh2005/nudge'
  s.license = 'MIT'
  s.platform = :ios, '16.4'
  s.swift_version = '5.9'
  s.source = { git: 'https://github.com/sksingh2005/nudge.git' }
  s.static_framework = true
  s.dependency 'ExpoModulesCore'
  s.source_files = '**/*.swift'
end
