import UIKit
import WebKit

@main
final class AppDelegate: UIResponder, UIApplicationDelegate {}

final class SceneDelegate: UIResponder, UIWindowSceneDelegate {
    var window: UIWindow?

    func scene(_ scene: UIScene, willConnectTo session: UISceneSession,
               options connectionOptions: UIScene.ConnectionOptions) {
        guard let scene = scene as? UIWindowScene else { return }
        let window = UIWindow(windowScene: scene)
        window.rootViewController = GameController()
        self.window = window
        window.makeKeyAndVisible()
    }

    func sceneDidBecomeActive(_ scene: UIScene) {
        UIApplication.shared.isIdleTimerDisabled = true
    }

    func sceneWillResignActive(_ scene: UIScene) {
        UIApplication.shared.isIdleTimerDisabled = false
        (window?.rootViewController as? GameController)?.suspendGame()
    }
}

final class GameController: UIViewController, WKNavigationDelegate {
    private let entry = Bundle.main.url(forResource: "index", withExtension: "html", subdirectory: "content")
    private let webView = WKWebView()
    private let retry = UIButton(configuration: .filled())

    override var preferredStatusBarStyle: UIStatusBarStyle { .lightContent }

    override func viewDidLoad() {
        super.viewDidLoad()
        view.backgroundColor = UIColor(named: "LaunchColor")
        webView.isOpaque = false
        webView.backgroundColor = .clear
        webView.navigationDelegate = self
        webView.allowsBackForwardNavigationGestures = false
        webView.scrollView.contentInsetAdjustmentBehavior = .never
        webView.scrollView.bounces = false
        webView.scrollView.pinchGestureRecognizer?.isEnabled = false
        webView.translatesAutoresizingMaskIntoConstraints = false
        view.addSubview(webView)

        retry.configuration?.title = "游戏加载中断，点此重试"
        retry.configuration?.baseBackgroundColor = UIColor(red: 1, green: 0.85, blue: 0.54, alpha: 1)
        retry.configuration?.baseForegroundColor = view.backgroundColor
        retry.configuration?.cornerStyle = .capsule
        retry.configuration?.titleAlignment = .center
        retry.addTarget(self, action: #selector(loadGame), for: .touchUpInside)
        retry.translatesAutoresizingMaskIntoConstraints = false
        view.addSubview(retry)

        // Keep the whole game viewport clear of the camera and the home
        // gesture area, including the garage header and full-screen dialogs.
        let safe = view.safeAreaLayoutGuide
        NSLayoutConstraint.activate([
            webView.leadingAnchor.constraint(equalTo: safe.leadingAnchor),
            webView.trailingAnchor.constraint(equalTo: safe.trailingAnchor),
            webView.topAnchor.constraint(equalTo: safe.topAnchor),
            webView.bottomAnchor.constraint(equalTo: safe.bottomAnchor),
            retry.centerXAnchor.constraint(equalTo: safe.centerXAnchor),
            retry.centerYAnchor.constraint(equalTo: safe.centerYAnchor),
            retry.widthAnchor.constraint(lessThanOrEqualTo: safe.widthAnchor, constant: -32),
            retry.heightAnchor.constraint(greaterThanOrEqualToConstant: 48)
        ])
        loadGame()
    }

    @objc private func loadGame() {
        guard let entry else {
            showRetry()
            return
        }
        webView.isHidden = false
        retry.isHidden = true
        webView.loadFileURL(entry, allowingReadAccessTo: entry.deletingLastPathComponent())
    }

    func suspendGame() {
        webView.evaluateJavaScript("window.kartSuspend?.()")
    }

    private func showRetry() {
        webView.isHidden = true
        retry.isHidden = false
        UIAccessibility.post(notification: .screenChanged, argument: retry)
    }

    func webViewWebContentProcessDidTerminate(_ webView: WKWebView) {
        showRetry()
    }

    func webView(_ webView: WKWebView, didFailProvisionalNavigation navigation: WKNavigation!,
                 withError error: Error) {
        if (error as NSError).code != NSURLErrorCancelled { showRetry() }
    }

    func webView(_ webView: WKWebView, didFail navigation: WKNavigation!, withError error: Error) {
        if (error as NSError).code != NSURLErrorCancelled { showRetry() }
    }

    func webView(_ webView: WKWebView, decidePolicyFor action: WKNavigationAction,
                 decisionHandler: @escaping (WKNavigationActionPolicy) -> Void) {
        guard let url = action.request.url else {
            decisionHandler(.cancel)
            return
        }
        if url.isFileURL, action.targetFrame?.isMainFrame == true,
           url.standardizedFileURL.path == entry?.standardizedFileURL.path {
            decisionHandler(.allow)
            return
        }
        // Only an explicit tap on a reference can leave the local document.
        decisionHandler(.cancel)
        if action.sourceFrame.isMainFrame, action.navigationType == .linkActivated,
           url.scheme == "https" || url.scheme == "http" {
            UIApplication.shared.open(url)
        }
    }
}
