import AVFoundation
import Foundation
import Speech

@MainActor final class NotebookAudio {
  private var recorder: AVAudioRecorder?
  private var url: URL?
  private var speechTask: SFSpeechRecognitionTask?
  func begin() async throws {
    let allowed = await AVAudioApplication.requestRecordPermission()
    guard allowed else {
      throw failure("Microphone permission was declined. Type your take below.")
    }
    let session = AVAudioSession.sharedInstance()
    try session.setCategory(.playAndRecord, mode: .spokenAudio, options: [.defaultToSpeaker])
    try session.setActive(true)
    let file = FileManager.default.temporaryDirectory.appendingPathComponent(UUID().uuidString)
      .appendingPathExtension("m4a")
    do {
      let r = try AVAudioRecorder(
        url: file,
        settings: [
          AVFormatIDKey: kAudioFormatMPEG4AAC, AVSampleRateKey: 24000, AVNumberOfChannelsKey: 1,
          AVEncoderBitRateKey: 48000,
        ])
      guard r.record(forDuration: 90) else { throw failure("Recording could not start.") }
      recorder = r
      url = file
    } catch {
      try? session.setActive(false)
      throw error
    }
  }
  func interrupt() {
    recorder?.stop()
    try? AVAudioSession.sharedInstance().setActive(false, options: .notifyOthersOnDeactivation)
  }
  func finish() throws -> String {
    interrupt()
    guard let url else { throw failure("No recording is available.") }
    defer {
      try? FileManager.default.removeItem(at: url)
      self.url = nil
      recorder = nil
    }
    return try Data(contentsOf: url).base64EncodedString()
  }
  var speechStatus: String {
    guard let recognizer = SFSpeechRecognizer(locale: .current),
      recognizer.supportsOnDeviceRecognition
    else { return "unavailable for " + Locale.current.identifier }
    return recognizer.isAvailable
      ? "available for " + Locale.current.identifier
      : "unavailable for " + Locale.current.identifier
  }
  func transcript(_ encoded: String) async throws -> String {
    guard let r = SFSpeechRecognizer(locale: .current), r.isAvailable, r.supportsOnDeviceRecognition
    else { throw failure("Local speech is unavailable for this language. Type your words.") }
    let auth = await withCheckedContinuation { c in
      SFSpeechRecognizer.requestAuthorization { c.resume(returning: $0) }
    }
    guard auth == .authorized else {
      throw failure("Speech permission was declined. Your recording stays here.")
    }
    guard let data = Data(base64Encoded: encoded), data.count <= 8 * 1024 * 1024 else {
      throw failure("Recording is too large.")
    }
    let tmp = FileManager.default.temporaryDirectory.appendingPathComponent(UUID().uuidString)
      .appendingPathExtension("m4a")
    try data.write(to: tmp, options: .atomic)
    defer { try? FileManager.default.removeItem(at: tmp) }
    let req = SFSpeechURLRecognitionRequest(url: tmp)
    req.requiresOnDeviceRecognition = true
    req.shouldReportPartialResults = false
    return try await withCheckedThrowingContinuation { c in
      var finished = false
      speechTask = r.recognitionTask(with: req) { result, error in
        guard !finished else { return }
        if let error {
          finished = true
          c.resume(throwing: error)
        } else if let result, result.isFinal {
          finished = true
          c.resume(returning: result.bestTranscription.formattedString)
        }
      }
    }
  }
  private func failure(_ text: String) -> NSError {
    NSError(domain: "TermleafAudio", code: 1, userInfo: [NSLocalizedDescriptionKey: text])
  }
}
