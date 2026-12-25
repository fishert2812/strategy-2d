import SwiftUI
import Capacitor
import WebKit

public struct CapacitorView: UIViewControllerRepresentable {
    public func makeUIViewController(context: Context) -> CAPBridgeViewController {
        NeonViewController()
    }

    public func updateUIViewController(_ vc: CAPBridgeViewController, context: Context) {}
}

/// Свои плагины приложения (не из npm) подключаются здесь.
class NeonViewController: CAPBridgeViewController {
    private let zapas = Zapas()

    /// Страница с первого мгновения получает окно во весь экран. Capacitor создаёт его 0×0 и растягивает позже;
    /// в медленном запуске игра успевала нарисовать карту на холсте 0×0 и показывала InvalidStateError (проба в симуляторе, 22.12).
    override func webView(with frame: CGRect, configuration: WKWebViewConfiguration) -> WKWebView {
        super.webView(with: UIScreen.main.bounds, configuration: configuration)
    }

    @objc private func neaktivno() { webView?.evaluateJavaScript("window.dispatchEvent(new Event('neaktivno'))", completionHandler: nil) }

    override func capacitorDidLoad() {
        bridge?.registerPluginInstance(GameCenterPlugin())
        // Звонок, окно системы, шторка: игра узнаёт, что она больше не под пальцем (kasanie.js не нажимает кнопку сама).
        NotificationCenter.default.addObserver(self, selector: #selector(neaktivno), name: UIApplication.willResignActiveNotification, object: nil)
        guard let stranica = webView?.configuration.userContentController else { return }
        stranica.add(zapas, name: "zapas")
        if let s = zapas.scenarij() { stranica.addUserScript(s) }
#if DEBUG && targetEnvironment(simulator)
        // Симулятор — не игрок: номер телефона в журнале у него «robot» и три знака, сводки такие номера не считают (proby/neon/robot_zhurnala.mjs).
        // Сценарий идёт после запаса прогресса: номер, вернувшийся из запаса, остаётся, а новый сам уходит в запас.
        stranica.addUserScript(WKUserScript(source: "(function () { var L = localStorage, k = 'sv_neon_igrok'; if (!L.getItem(k)) L.setItem(k, 'robot' + (100 + Math.floor(Math.random() * 900))); })()", injectionTime: .atDocumentStart, forMainFrameOnly: true))
#endif
#if DEBUG
        // Проба в симуляторе (app/proba/): сценарий из окружения читает состояние игры и пишет его в файл для теста.
        // В сборке Release этого кода нет.
        let okr = ProcessInfo.processInfo.environment
        if let js = okr["PROBA_JS"], let fajl = okr["PROBA_FAJL"] {
            try? "\(NSHomeDirectory())\n\(ProcessInfo.processInfo.processIdentifier)".write(toFile: fajl + ".dom", atomically: true, encoding: .utf8)
            stranica.add(Pisar(fajl), name: "proba")
            stranica.addUserScript(WKUserScript(source: js, injectionTime: .atDocumentEnd, forMainFrameOnly: true))
        }
#endif
    }
}

#if DEBUG
/// Пишет в файл последнее сообщение сценария пробы.
final class Pisar: NSObject, WKScriptMessageHandler {
    private let fajl: String
    init(_ fajl: String) { self.fajl = fajl }
    func userContentController(_ userContentController: WKUserContentController, didReceive message: WKScriptMessage) {
        try? "\(message.body)".write(toFile: fajl, atomically: true, encoding: .utf8)
    }
}
#endif
