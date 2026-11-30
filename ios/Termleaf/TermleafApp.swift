import FirebaseAILogic
import FirebaseAppCheck
import GoogleSignIn
import FirebaseCore
import SQLite3
import SwiftUI
import UniformTypeIdentifiers
import WebKit
import PDFKit

private struct NotebookError: LocalizedError {
  var message: String
  init(_ message: String) { self.message = message }
  var errorDescription: String? { message }
}
private final class Attestation: NSObject, AppCheckProviderFactory {
  func createProvider(with app: FirebaseApp) -> AppCheckProvider? {
    AppAttestProvider(app: app)
  }
}
private let notebookPaper = UIColor.white

@main struct TermleafApp: App {
  init() {
    if let path = Bundle.main.path(forResource: "GoogleService-Info", ofType: "plist"),
      let options = FirebaseOptions(contentsOfFile: path), options.projectID == "termleaf-515623"
    {
      #if DEBUG && !targetEnvironment(simulator)
        AppCheck.setAppCheckProviderFactory(AppCheckDebugProviderFactory())
      #else
        AppCheck.setAppCheckProviderFactory(Attestation())
      #endif
      FirebaseApp.configure(options: options)
    }
  }
  var body: some Scene {
    WindowGroup {
      MobileDesk()
        .onOpenURL { url in _ = GIDSignIn.sharedInstance.handle(url) }
    }
  }
}
@MainActor private final class DeskNavigation: ObservableObject {
  @Published var location = "welcome"
  weak var web: WKWebView?
  static let tabs = [("home", "Desk", "house"), ("library", "Library", "books.vertical"), ("sessions", "Sessions", "clock")]
  func select(_ destination: String) {
    web?.callAsyncJavaScript(
      "window.dispatchEvent(new CustomEvent('termleaf-navigation', {detail: destination}))",
      arguments: ["destination": destination], in: nil, in: .page, completionHandler: nil)
  }
}

private struct DeskTabs: UIViewRepresentable {
  @ObservedObject var navigation: DeskNavigation
  func makeCoordinator() -> Coordinator { Coordinator(navigation) }
  func makeUIView(context: Context) -> UITabBar {
    let bar = UITabBar()
    bar.delegate = context.coordinator
    bar.tintColor = UIColor(red: 0.21, green: 0.20, blue: 0.74, alpha: 1)
    bar.items = DeskNavigation.tabs.enumerated().map { index, tab in
      let item = UITabBarItem(title: tab.1, image: UIImage(systemName: tab.2), tag: index)
      item.selectedImage = UIImage(systemName: tab.2 + ".fill")
      item.accessibilityIdentifier = "studio-tab-" + tab.0
      return item
    }
    return bar
  }
  func updateUIView(_ bar: UITabBar, context: Context) {
    if let index = DeskNavigation.tabs.firstIndex(where: { $0.0 == navigation.location }) {
      bar.selectedItem = bar.items?[index]
    }
  }
  final class Coordinator: NSObject, UITabBarDelegate {
    let navigation: DeskNavigation
    init(_ navigation: DeskNavigation) { self.navigation = navigation }
    func tabBar(_ tabBar: UITabBar, didSelect item: UITabBarItem) {
      navigation.select(DeskNavigation.tabs[item.tag].0)
      // The desk owns navigation and can defer a tap while it is saving.
      if let index = DeskNavigation.tabs.firstIndex(where: { $0.0 == navigation.location }) {
        tabBar.selectedItem = tabBar.items?[index]
      }
    }
  }
}

private struct MobileDesk: View {
  @StateObject private var navigation = DeskNavigation()
  var body: some View {
    VStack(spacing: 0) {
      NotebookView(navigation: navigation)
      if DeskNavigation.tabs.contains(where: { $0.0 == navigation.location }) {
        DeskTabs(navigation: navigation).frame(height: 52)
      }
    }
    .background(Color.white)
    .preferredColorScheme(.light)
  }
}

private final class Library {
  func access(_ value: String? = nil) throws -> String {
    let folder = try FileManager.default.url(
      for: .applicationSupportDirectory, in: .userDomainMask, appropriateFor: nil, create: true)
    var db: OpaquePointer?
    guard sqlite3_open(folder.appendingPathComponent("notebooks.sqlite").path, &db) == SQLITE_OK
    else { throw NotebookError("Could not open notebook storage.") }
    defer { sqlite3_close(db) }
    guard
      sqlite3_exec(
        db, "CREATE TABLE IF NOT EXISTS library (id INTEGER PRIMARY KEY, content TEXT NOT NULL)",
        nil, nil, nil) == SQLITE_OK
    else { throw NotebookError("Could not open the notebook library.") }
    var statement: OpaquePointer?
    guard
      sqlite3_prepare_v2(
        db,
        value == nil
          ? "SELECT content FROM library WHERE id=1" : "INSERT OR REPLACE INTO library VALUES(1,?)",
        -1, &statement, nil) == SQLITE_OK
    else { throw NotebookError("Could not read library.") }
    defer { sqlite3_finalize(statement) }
    if let value {
      sqlite3_bind_text(
        statement, 1, value, -1, unsafeBitCast(-1, to: sqlite3_destructor_type.self))
      guard sqlite3_step(statement) == SQLITE_DONE else {
        throw NotebookError("Could not save notebook. Check device storage.")
      }
      return "saved"
    }
    let result = sqlite3_step(statement)
    if result == SQLITE_DONE { return "" }
    guard result == SQLITE_ROW, let text = sqlite3_column_text(statement, 0) else {
      throw NotebookError("Could not read notebook.")
    }
    return String(cString: text)
  }
}
private final class StudyWebView: WKWebView {
  private lazy var writingToolbar: UIToolbar = {
    let bar = UIToolbar()
    bar.items = [
      UIBarButtonItem(systemItem: .flexibleSpace),
      UIBarButtonItem(title: "Done", style: .done, target: self, action: #selector(finishWriting)),
    ]
    bar.sizeToFit()
    return bar
  }()
  override var inputAccessoryView: UIView? { writingToolbar }
  @objc private func finishWriting() { endEditing(true) }
}
private struct NotebookView: UIViewRepresentable {
  let navigation: DeskNavigation
  func makeCoordinator() -> Coordinator { Coordinator(navigation) }
  func makeUIView(context: Context) -> WKWebView {
    let config = WKWebViewConfiguration()
    config.allowsInlineMediaPlayback = true
    config.userContentController.add(context.coordinator, name: "termleaf")
    let web = StudyWebView(frame: .zero, configuration: config)
    web.isOpaque = false
    web.backgroundColor = notebookPaper
    web.scrollView.backgroundColor = notebookPaper
    web.underPageBackgroundColor = notebookPaper
    web.navigationDelegate = context.coordinator
    web.uiDelegate = context.coordinator
    web.allowsBackForwardNavigationGestures = true
    context.coordinator.web = web
    navigation.web = web
    if let root = Bundle.main.resourceURL?.appendingPathComponent("Web") {
      web.loadFileURL(root.appendingPathComponent("index.html"), allowingReadAccessTo: root)
    }
    return web
  }
  func updateUIView(_ view: WKWebView, context: Context) {}
  static func dismantleUIView(_ uiView: WKWebView, coordinator: Coordinator) {
    uiView.configuration.userContentController.removeScriptMessageHandler(forName: "termleaf")
  }
  @MainActor
  final class Coordinator: NSObject, WKScriptMessageHandler, WKNavigationDelegate, WKUIDelegate,
    UIDocumentPickerDelegate
  {
    weak var web: WKWebView?
    private var pending: (id: String, action: String, url: URL?)?
    private let library = Library()
    private var activePDF: PDFDocument?
    private let audio = NotebookAudio()
    private var backgroundObserver: NSObjectProtocol?
    let navigation: DeskNavigation
    init(_ navigation: DeskNavigation) {
      self.navigation = navigation
      super.init()
      backgroundObserver = NotificationCenter.default.addObserver(
        forName: UIApplication.didEnterBackgroundNotification, object: nil, queue: .main
      ) { [weak self] _ in Task { @MainActor in self?.audio.interrupt() } }
    }
    deinit {
      if let backgroundObserver { NotificationCenter.default.removeObserver(backgroundObserver) }
    }
    private let storageQueue = DispatchQueue(label: "study.termleaf.storage")
    func webView(
      _ webView: WKWebView, decidePolicyFor action: WKNavigationAction,
      decisionHandler: @escaping (WKNavigationActionPolicy) -> Void
    ) {
      let root =
        Bundle.main.resourceURL!.appendingPathComponent("Web").standardizedFileURL.path + "/"
      let url = action.request.url
      if action.navigationType == .linkActivated, let url, ["https","http"].contains(url.scheme?.lowercased() ?? "") {
        UIApplication.shared.open(url)
        decisionHandler(.cancel)
        return
      }
      decisionHandler(
        url?.isFileURL == true && url!.standardizedFileURL.path.hasPrefix(root) ? .allow : .cancel)
    }
    func userContentController(_ controller: WKUserContentController, didReceive m: WKScriptMessage)
    {
      guard m.frameInfo.isMainFrame, m.frameInfo.request.url?.isFileURL == true,
        let raw = m.body as? String,
        let obj = try? JSONSerialization.jsonObject(with: Data(raw.utf8)) as? [String: String],
        let id = obj["id"], let action = obj["action"]
      else { return }
      let value = obj["value"] ?? ""
      Task {
        do {
          let result: String
          switch action {
          case "load", "save":
            result = try await withCheckedThrowingContinuation { continuation in
              storageQueue.async {
                do {
                  continuation.resume(
                    returning: try self.library.access(action == "save" ? value : nil))
                } catch { continuation.resume(throwing: error) }
              }
            }
          case "navigation":
            guard ["home", "library", "sessions", "detail", "welcome"].contains(value) else {
              throw NotebookError("Unknown study destination.")
            }
            navigation.location = value
            result = ""
          case "googleSignIn":
            guard let presenter = web?.window?.rootViewController else {
              throw NotebookError("Open the study desk and try Google sign-in again.")
            }
            do {
              let account = try await GIDSignIn.sharedInstance.signIn(withPresenting: presenter)
              guard let token = account.user.idToken?.tokenString else {
                throw NotebookError("Google did not return an account. Try again.")
              }
              result = token
            } catch let error as NSError where error.domain == kGIDSignInErrorDomain && error.code == GIDSignInError.canceled.rawValue {
              throw NotebookError("Google sign-in was cancelled.")
            }
          case "googleSignOut":
            GIDSignIn.sharedInstance.signOut()
            result = ""
          case "openPDF":
            guard let data = Data(base64Encoded: value), let document = PDFDocument(data: data),
              !document.isLocked, document.pageCount > 0 else {
              throw NotebookError("This PDF could not be opened. Try an unlocked copy.")
            }
            activePDF = document
            result = String(document.pageCount)
          case "renderPDF":
            guard let options = try JSONSerialization.jsonObject(with: Data(value.utf8)) as? [String: Int],
              let index = options["index"], index >= 0, index < (activePDF?.pageCount ?? 0),
              let page = activePDF?.page(at: index) else { throw NotebookError("Open this PDF again.") }
            let bounds = page.bounds(for: .cropBox)
            let edge = CGFloat(min(2400, max(320, options["longEdge"] ?? 1600)))
            let ratio = edge / max(1, max(bounds.width, bounds.height))
            let size = CGSize(width: max(1, bounds.width * ratio), height: max(1, bounds.height * ratio))
            guard let jpeg = page.thumbnail(of: size, for: .cropBox).jpegData(compressionQuality: 0.92)
            else { throw NotebookError("This page could not be rendered.") }
            result = String(decoding: try JSONSerialization.data(withJSONObject: [
              "image": jpeg.base64EncodedString(), "text": page.string ?? ""
            ]), as: UTF8.self)
          case "recordStart":
            try await audio.begin()
            result = "recording"
          case "recordStop": result = try audio.finish()
          case "speechStatus": result = audio.speechStatus
          case "transcribe": result = try await audio.transcript(value)
          case "modelStatus":
            switch FirebaseAI.SystemLanguageModel.default.availability {
            case .available: result = "available"
            case .unavailable(.deviceNotEligible): result = "ineligible"
            case .unavailable(.appleIntelligenceNotEnabled): result = "disabled"
            case .unavailable(.modelNotReady): result = "preparing"
            default: result = "unavailable"
            }
          case "local", "cloud", "cloudMedia":
            guard let app = FirebaseApp.app(), app.options.projectID == "termleaf-515623" else {
              throw NotebookError("Registered Termleaf Firebase configuration is required.")
            }
            let ai = FirebaseAI.firebaseAI(
              app: app, backend: .agentPlatform(location: "global"), useLimitedUseAppCheckTokens: true)
            let text: String
            if action == "local" {
              let model = FirebaseAI.SystemLanguageModel.default
              guard model.isAvailable else {
                throw NotebookError("Device model is unavailable. Open prepared practice.")
              }
              let answer = try await ai.generativeModelSession(model: model).respond(to: value)
              guard answer.rawResponse.modelVersion == "apple-foundation-models-system-language-model" else {
                throw NotebookError("The SDK did not confirm the Apple system model.")
              }
              text = answer.content
            } else {
              let model = ai.generativeModel(modelName: "gemini-3.5-flash-lite")
              let answer: GenerateContentResponse
              if action == "cloudMedia" {
                guard
                  let packet = try JSONSerialization.jsonObject(with: Data(value.utf8))
                    as? [String: String], let prompt = packet["text"],
                  let mime = packet["mimeType"],
                  let data = Data(base64Encoded: packet["data"] ?? ""),
                  data.count <= 8 * 1024 * 1024
                else { throw NotebookError("Cannot read this attachment.") }
                answer = try await model.generateContent(
                  prompt, InlineDataPart(data: data, mimeType: mime))
              } else {
                answer = try await model.generateContent(value)
              }
              guard let content = answer.text else {
                throw NotebookError("No question was returned.")
              }
              text = content
            }
            result = String(
              decoding: try JSONSerialization.data(withJSONObject: [
                "text": text,
                "route": action == "local" ? "On this device" : "Cloud with permission",
              ]), as: UTF8.self)
          case "export", "import", "pickStudyFile":
            try picker(id: id, action: action, value: value)
            return
          default: throw NotebookError("Unknown notebook action.")
          }
          reply(id, true, result)
        } catch { reply(id, false, error.localizedDescription) }
      }
    }
    private func reply(_ id: String, _ ok: Bool, _ value: String) {
      web?.callAsyncJavaScript(
        "window.termleafReply(id,ok,value)", arguments: ["id": id, "ok": ok, "value": value],
        in: nil, in: .page, completionHandler: nil)
    }
    private func picker(id: String, action: String, value: String) throws {
      guard pending == nil, let parent = web?.window?.rootViewController else {
        throw NotebookError("Files is busy.")
      }
      let picker: UIDocumentPickerViewController
      if action == "export" {
        let obj = try JSONSerialization.jsonObject(with: Data(value.utf8)) as? [String: String]
        guard let data = Data(base64Encoded: obj?["data"] ?? "") else {
          throw NotebookError("Invalid notebook data.")
        }
        let dir = FileManager.default.temporaryDirectory.appendingPathComponent(UUID().uuidString)
        try FileManager.default.createDirectory(at: dir, withIntermediateDirectories: true)
        let url = dir.appendingPathComponent("Termleaf notebook.termleaf")
        try data.write(to: url, options: .atomic)
        picker = UIDocumentPickerViewController(forExporting: [url], asCopy: true)
        pending = (id, action, url)
      } else {
        let types: [UTType] = action == "pickStudyFile" ? [.pdf, UTType(filenameExtension: "termleaf") ?? .data] : [.data]
        picker = UIDocumentPickerViewController(forOpeningContentTypes: types, asCopy: true)
        pending = (id, action, nil)
      }
      picker.delegate = self
      parent.present(picker, animated: true)
    }
    func documentPickerWasCancelled(_ controller: UIDocumentPickerViewController) {
      if let p = pending {
        reply(p.id, p.action == "pickStudyFile", p.action == "pickStudyFile" ? "" : "File action cancelled.")
        cleanup()
      }
    }
    private func cleanup() {
      if let url = pending?.url {
        try? FileManager.default.removeItem(at: url.deletingLastPathComponent())
      }
      pending = nil
    }
    func documentPicker(
      _ controller: UIDocumentPickerViewController, didPickDocumentsAt urls: [URL]
    ) {
      guard let p = pending else { return }
      defer { cleanup() }
      do {
        guard let url = urls.first else { throw NotebookError("No file selected.") }
        if p.action == "export" {
          reply(p.id, true, "saved")
          return
        }
        if p.action == "pickStudyFile" {
          let payload = ["name": url.lastPathComponent, "data": try Data(contentsOf: url, options: .mappedIfSafe).base64EncodedString()]
          let json = try JSONSerialization.data(withJSONObject: payload)
          reply(p.id, true, String(decoding: json, as: UTF8.self))
          return
        }
        let size = try url.resourceValues(forKeys: [.fileSizeKey]).fileSize ?? Int.max
        guard size <= 33 * 1024 * 1024 else { throw NotebookError("Notebook exceeds 32 MB.") }
        reply(p.id, true, try Data(contentsOf: url).base64EncodedString())
      } catch { reply(p.id, false, error.localizedDescription) }
    }
  }
}
