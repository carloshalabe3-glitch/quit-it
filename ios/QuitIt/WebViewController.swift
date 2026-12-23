import LocalAuthentication
import MessageUI
import UIKit
import WebKit
import WidgetKit

final class WebViewController: UIViewController {
    private let saved = SavedCopy()
    private var webView: WKWebView!
    private let cover = UIView()
    private var checkingFace = false
    var wasInBackground = false
    private var dark = false { didSet { setNeedsStatusBarAppearanceUpdate() } }

    override var preferredStatusBarStyle: UIStatusBarStyle { dark ? .lightContent : .darkContent }

    override func viewDidLoad() {
        super.viewDidLoad()
        let ground = UIColor(named: "Ground")
        view.backgroundColor = ground
        dark = traitCollection.userInterfaceStyle == .dark

        let config = WKWebViewConfiguration()
        config.setURLSchemeHandler(BundleScheme(), forURLScheme: "quitit")
        config.userContentController.addScriptMessageHandler(self, contentWorld: .page, name: "quitit")
        webView = WKWebView(frame: view.bounds, configuration: config)
        webView.autoresizingMask = [.flexibleWidth, .flexibleHeight]
        webView.isOpaque = false
        webView.backgroundColor = ground
        webView.scrollView.contentInsetAdjustmentBehavior = .never
        webView.scrollView.showsVerticalScrollIndicator = false
        webView.allowsLinkPreview = false
        webView.navigationDelegate = self
        if #available(iOS 26.0, *) {
            webView.scrollView.topEdgeEffect.isHidden = true
            webView.scrollView.bottomEdgeEffect.isHidden = true
        }
        #if DEBUG
        webView.isInspectable = true
        #endif
        view.addSubview(webView)

        load()
    }

    /// The face check itself makes the app inactive, so it doesn't count.
    func setCovered(_ covered: Bool) {
        cover.backgroundColor = dark ? UIColor(red: 0x12 / 255, green: 0x11 / 255, blue: 0x0F / 255, alpha: 1)
                                     : UIColor(red: 0xF1 / 255, green: 0xED / 255, blue: 0xE1 / 255, alpha: 1)
        guard covered, !checkingFace, let window = view.window else { cover.removeFromSuperview(); return }
        view.endEditing(true)
        cover.frame = window.bounds
        window.addSubview(cover)   // on the window, so it also hides an open share sheet
    }

    /// After a trip to the background the page first decides whether to lock, so the cover
    /// never lifts on a habit that should be behind the lock screen.
    func uncover() {
        guard wasInBackground, cover.superview != nil else { wasInBackground = false; setCovered(false); return }
        wasInBackground = false
        var lifted = false
        let lift = { [weak self] in
            guard !lifted else { return }
            lifted = true
            if UIApplication.shared.applicationState == .active { self?.setCovered(false) }
        }
        webView.callAsyncJavaScript("return window.quitItReturned ? await quitItReturned() : true",
                                    arguments: [:], in: nil, in: .page) { _ in lift() }
        DispatchQueue.main.asyncAfter(deadline: .now() + 1.5, execute: lift)   // if the page is still starting
    }

    private func load() {
        let copy = saved.read()
        if !copy.isEmpty { updateWidgets(copy) }
        let boot: [String: Any] = ["saved": copy, "faceId": hasFaceID,
                                   "language": Bundle.main.preferredLocalizations.first ?? "en",
                                   "version": Bundle.main.infoDictionary?["CFBundleShortVersionString"] as? String ?? ""]
        guard let file = Bundle.main.url(forResource: "Bridge", withExtension: "js"),
              let script = try? String(contentsOf: file, encoding: .utf8),
              let json = try? JSONSerialization.data(withJSONObject: boot) else { return }
        let source = script.replacingOccurrences(of: "/*BOOT*/{}/*END*/", with: String(decoding: json, as: UTF8.self))
        let content = webView.configuration.userContentController
        content.removeAllUserScripts()
        content.addUserScript(WKUserScript(source: source, injectionTime: .atDocumentStart, forMainFrameOnly: true))
        webView.load(URLRequest(url: BundleScheme.start))
    }

    private func updateWidgets(_ values: [String: String]) {
        if WidgetData.update(from: values) { WidgetCenter.shared.reloadAllTimelines() }
    }

    private var hasFaceID: Bool {
        let context = LAContext()
        return context.canEvaluatePolicy(.deviceOwnerAuthenticationWithBiometrics, error: nil) && context.biometryType == .faceID
    }

    private func checkFace() async -> Bool {
        // Asked while the app is still coming back: wait until its lock screen is in view.
        var waited = 0
        while UIApplication.shared.applicationState != .active || cover.superview != nil {
            guard waited < 60 else { return false }
            waited += 1
            try? await Task.sleep(for: .milliseconds(50))
        }
        if waited > 0 { try? await Task.sleep(for: .milliseconds(400)) }
        let context = LAContext()
        context.localizedFallbackTitle = ""   // the app's own PIN is the fallback
        checkingFace = true
        defer { checkingFace = false }
        return (try? await context.evaluatePolicy(.deviceOwnerAuthenticationWithBiometrics, localizedReason: String(localized: "Unlock Ex Habit"))) ?? false
    }

    /// Apple's mail sheet, or another mail app. False when this iPhone can't send mail.
    private func feedback(to address: String, subject: String) async -> Bool {
        let info = Bundle.main.infoDictionary ?? [:]
        let version = "\(info["CFBundleShortVersionString"] ?? "?") (\(info["CFBundleVersion"] ?? "?"))"
        let body = "\n\n\nEx Habit \(version)\niPhone, iOS \(UIDevice.current.systemVersion)"
        if MFMailComposeViewController.canSendMail(), presentedViewController == nil {
            let mail = MFMailComposeViewController()
            mail.mailComposeDelegate = self
            mail.setToRecipients([address])
            mail.setSubject(subject)
            mail.setMessageBody(body, isHTML: false)
            present(mail, animated: true)
            return true
        }
        var parts = URLComponents()
        parts.scheme = "mailto"
        parts.path = address
        parts.queryItems = [URLQueryItem(name: "subject", value: subject), URLQueryItem(name: "body", value: body)]
        guard let url = parts.url else { return false }
        return await UIApplication.shared.open(url)
    }

    private func share(image dataURL: String, filename: String) async -> Bool {
        guard let comma = dataURL.firstIndex(of: ","),
              let data = Data(base64Encoded: String(dataURL[dataURL.index(after: comma)...])) else { return false }
        let file = FileManager.default.temporaryDirectory.appending(path: (filename as NSString).lastPathComponent)
        guard (try? data.write(to: file, options: .atomic)) != nil else { return false }
        return await withCheckedContinuation { done in
            let sheet = UIActivityViewController(activityItems: [file], applicationActivities: nil)
            sheet.completionWithItemsHandler = { _, completed, _, _ in
                try? FileManager.default.removeItem(at: file)
                done.resume(returning: completed)
            }
            present(sheet, animated: true)
        }
    }
}

extension WebViewController: WKScriptMessageHandlerWithReply {
    func userContentController(_ controller: WKUserContentController, didReceive message: WKScriptMessage) async -> (Any?, String?) {
        guard let body = message.body as? [String: Any], let name = body["name"] as? String else { return (nil, "Bad message") }
        switch name {
        case "save":
            if let data = body["data"] as? [String: String] {
                saved.write(data)
                updateWidgets(data)
            }
        case "theme":
            dark = body["dark"] as? Bool ?? false
        case "haptic":
            if body["kind"] as? String == "error" { UINotificationFeedbackGenerator().notificationOccurred(.error) }
            else { UIImpactFeedbackGenerator(style: .light).impactOccurred() }
        case "faceId":
            return (await checkFace(), nil)
        case "feedback":
            return (await feedback(to: body["to"] as? String ?? "", subject: body["subject"] as? String ?? "Ex Habit"), nil)
        case "share":
            guard let image = body["image"] as? String, let filename = body["filename"] as? String else { return (false, nil) }
            return (await share(image: image, filename: filename), nil)
        default:
            return (nil, "Unknown message")
        }
        return (true, nil)
    }
}

extension WebViewController: MFMailComposeViewControllerDelegate {
    func mailComposeController(_ controller: MFMailComposeViewController, didFinishWith result: MFMailComposeResult, error: Error?) {
        controller.dismiss(animated: true)
    }
}

extension WebViewController: WKNavigationDelegate {
    func webView(_ webView: WKWebView, decidePolicyFor action: WKNavigationAction) async -> WKNavigationActionPolicy {
        guard let url = action.request.url else { return .cancel }
        if url.scheme == "quitit" { return .allow }
        // The privacy policy opens in Safari.
        if url.scheme == "https", action.navigationType == .linkActivated { await UIApplication.shared.open(url) }
        return .cancel
    }

    // iOS can stop the page while the app is in the background; start it again, locked.
    func webViewWebContentProcessDidTerminate(_ webView: WKWebView) { load() }
}
