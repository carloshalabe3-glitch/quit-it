import UIKit

@main
final class AppDelegate: UIResponder, UIApplicationDelegate {
    func application(_ application: UIApplication, configurationForConnecting session: UISceneSession,
                     options: UIScene.ConnectionOptions) -> UISceneConfiguration {
        let config = UISceneConfiguration(name: nil, sessionRole: session.role)
        config.delegateClass = SceneDelegate.self
        return config
    }
}

final class SceneDelegate: UIResponder, UIWindowSceneDelegate {
    var window: UIWindow?
    private let web = WebViewController()

    func scene(_ scene: UIScene, willConnectTo session: UISceneSession, options: UIScene.ConnectionOptions) {
        guard let scene = scene as? UIWindowScene else { return }
        let window = UIWindow(windowScene: scene)
        window.rootViewController = web
        window.makeKeyAndVisible()
        self.window = window
    }

    // Habits never show in the app switcher.
    func sceneWillResignActive(_ scene: UIScene) { web.setCovered(true) }
    func sceneDidEnterBackground(_ scene: UIScene) { web.wasInBackground = true }
    func sceneDidBecomeActive(_ scene: UIScene) { web.uncover() }
}
