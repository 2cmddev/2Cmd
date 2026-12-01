// Turns one recording into text with macOS speech recognition, on this Mac only. DSH's own app does not declare
// the speech permission, so this small app asks for it instead.
//   TwoCmdVoice <folder> <language>   reads <folder>/audio.wav, writes <folder>/result.json
//   TwoCmdVoice --status <folder> <language>   never shows a permission prompt
import Foundation
import Speech

var args = Array(CommandLine.arguments.dropFirst())
let statusOnly = args.first == "--status"
if statusOnly { args.removeFirst() }
guard args.count == 2 else { exit(2) }
let folder = URL(fileURLWithPath: args[0], isDirectory: true)
let audio = folder.appendingPathComponent("audio.wav")

func finish(_ result: [String: Any]) -> Never {
  if let data = try? JSONSerialization.data(withJSONObject: result) {
    try? data.write(to: folder.appendingPathComponent("result.json"), options: .atomic)
  }
  exit(0)
}

let language = args[1] == "auto" ? Locale.preferredLanguages.first ?? "en-US" : args[1]
let regions = ["zh": "zh-CN", "en": "en-US", "ja": "ja-JP", "ko": "ko-KR", "es": "es-ES", "fr": "fr-FR", "de": "de-DE", "pt": "pt-BR", "ru": "ru-RU", "vi": "vi-VN"]
// "zh-Hans-US" and the like are not speech languages, so try the language and region, then the language alone.
let parts = Locale(identifier: language)
let code = parts.language.languageCode?.identifier ?? "en"
let script = parts.language.script?.identifier
let wanted = [language, code == "zh" && script == "Hant" ? "zh-TW" : nil, parts.region.map { "\(code)-\($0.identifier)" }, regions[code]].compactMap { $0 }
let known = Set(SFSpeechRecognizer.supportedLocales().map { $0.identifier.replacingOccurrences(of: "_", with: "-") })
let locale = wanted.first(where: known.contains) ?? language

let recognizer = known.contains(locale) ? SFSpeechRecognizer(locale: Locale(identifier: locale)) : nil
let onDevice = recognizer?.supportsOnDeviceRecognition ?? false
if statusOnly {
  finish(["authorization": SFSpeechRecognizer.authorizationStatus().rawValue, "locale": locale, "onDevice": onDevice])
}

// DSH deletes the folder to cancel.
let watch = DispatchSource.makeTimerSource(queue: .main)
watch.schedule(deadline: .now() + 0.2, repeating: 0.2)
watch.setEventHandler { if !FileManager.default.fileExists(atPath: audio.path) { exit(0) } }
watch.resume()
DispatchQueue.main.asyncAfter(deadline: .now() + 115) { finish(["error": "timeout"]) }

var task: SFSpeechRecognitionTask?
var transcript = Transcript()
SFSpeechRecognizer.requestAuthorization { status in
  DispatchQueue.main.async {
    guard status == .authorized else { finish(["error": "permission"]) }
    // Never falls back to Apple's servers.
    guard let recognizer, onDevice else { finish(["error": "language"]) }
    let request = SFSpeechURLRecognitionRequest(url: audio)
    request.requiresOnDeviceRecognition = true
    request.shouldReportPartialResults = true // sentences before a pause only arrive this way
    request.addsPunctuation = true
    request.taskHint = .dictation
    task = recognizer.recognitionTask(with: request) { result, error in
      // Only finished sentences have this metadata and real start times.
      if let result, result.isFinal || result.speechRecognitionMetadata != nil {
        let best = result.bestTranscription
        transcript.add(best.formattedString, start: best.segments.first?.timestamp ?? 0)
        if result.isFinal { finish(["text": transcript.text]) }
      }
      guard let error = error as NSError? else { return }
      if error.domain == "kAFAssistantErrorDomain" && error.code == 1110 { finish(["text": transcript.text]) } // no more speech heard
      finish(["error": error.domain == "kLSRErrorDomain" && error.code == 201 ? "dictation" : "failed"])
    }
  }
}
RunLoop.main.run()
