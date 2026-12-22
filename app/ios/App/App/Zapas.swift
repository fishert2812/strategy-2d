import Foundation
import WebKit

/// Родной запас прогресса игры: копия localStorage в Library/Application Support/zapas, файл на ключ.
/// Страница (zapas.js) шлёт сюда каждую запись и удаление, а при запуске получает снимок запаса и чинит по нему
/// localStorage, если телефон отстал: приложение убили до записи WKWebView на диск или iOS стёрла данные сайта.
/// Файлы, а не UserDefaults: запись файла заканчивается до ответа странице и переживает убитое приложение.
final class Zapas: NSObject, WKScriptMessageHandler {
    private let fm = FileManager.default
    private let papka: URL
    private let nomer = "_n"  // файл с номером последней записи; имена ключей кодируются процентами и с ним не совпадут

    override init() {
        papka = FileManager.default.urls(for: .applicationSupportDirectory, in: .userDomainMask)[0].appendingPathComponent("zapas", isDirectory: true)
        super.init()
        try? fm.createDirectory(at: papka, withIntermediateDirectories: true)
    }

    private func fajl(_ klyuch: String) -> URL {
        papka.appendingPathComponent(klyuch.addingPercentEncoding(withAllowedCharacters: .alphanumerics) ?? klyuch)
    }

    private func klyuchi() -> [String] {
        ((try? fm.contentsOfDirectory(atPath: papka.path)) ?? []).filter { $0 != nomer }.compactMap { $0.removingPercentEncoding }
    }

    private func zapisat(_ klyuch: String, _ znachenie: String) {
        let u = fajl(klyuch)
        if (try? String(contentsOf: u, encoding: .utf8)) != znachenie { try? znachenie.write(to: u, atomically: true, encoding: .utf8) }
    }

    /// Сценарий для страницы. Снимок вписан в его текст, чтобы починка шла синхронно, до кода игры.
    func scenarij() -> WKUserScript? {
        guard let u = Bundle.main.url(forResource: "zapas", withExtension: "js"), let js = try? String(contentsOf: u, encoding: .utf8) else { return nil }
        var d: [String: String] = [:]
        for k in klyuchi() { d[k] = try? String(contentsOf: fajl(k), encoding: .utf8) }
        let n = Int((try? String(contentsOf: papka.appendingPathComponent(nomer), encoding: .utf8)) ?? "") ?? 0
        guard let j = try? JSONSerialization.data(withJSONObject: ["n": n, "d": d]), let snimok = String(data: j, encoding: .utf8) else { return nil }
        return WKUserScript(source: js.replacingOccurrences(of: "__ZAPAS__", with: snimok), injectionTime: .atDocumentStart, forMainFrameOnly: true)
    }

    func userContentController(_ userContentController: WKUserContentController, didReceive message: WKScriptMessage) {
        guard message.frameInfo.isMainFrame, let t = message.body as? [String: Any], let n = t["n"] as? Int else { return }
        if let vse = t["vse"] as? [String: String] {  // сверка при запуске страницы: запас становится равен телефону
            for k in klyuchi() where vse[k] == nil { try? fm.removeItem(at: fajl(k)) }
            for (k, v) in vse { zapisat(k, v) }
        } else if let k = t["k"] as? String {
            if let v = t["v"] as? String { zapisat(k, v) } else { try? fm.removeItem(at: fajl(k)) }
        }
        try? String(n).write(to: papka.appendingPathComponent(nomer), atomically: true, encoding: .utf8)
    }
}
