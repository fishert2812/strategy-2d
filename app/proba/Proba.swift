import XCTest

/// Проба в симуляторе (.github/workflows/ios.yml, цель добавляет cel.rb): настоящий палец проходит бой 1.1,
/// приложение убивают сразу после записи звёзд и запускают снова, потом стирают данные сайта WKWebView и запускают ещё раз.
/// Состояние игры читает сценарий proba.js (только сборка Debug). Кадры и паспорт — в /tmp/neon_proba на машине сборки.
final class Proba: XCTestCase {
    let papka = "/tmp/neon_proba"
    let app = XCUIApplication()
    var zapusk = 0
    var pasport: [String] = []
    var fajl: String { "\(papka)/sost\(zapusk).json" }

    func pishi(_ s: String) {
        pasport.append(s)
        try? pasport.joined(separator: "\n").write(toFile: papka + "/pasport.txt", atomically: true, encoding: .utf8)
    }
    func kadr(_ imya: String) { try? XCUIScreen.main.screenshot().pngRepresentation.write(to: URL(fileURLWithPath: "\(papka)/\(imya).png")) }
    func sost() -> [String: Any] {
        guard let d = FileManager.default.contents(atPath: fajl) else { return [:] }
        return ((try? JSONSerialization.jsonObject(with: d)) as? [String: Any]) ?? [:]
    }
    func zhdat(_ chto: String, _ sek: Double = 120, _ usl: ([String: Any]) -> Bool) -> [String: Any] {
        let konec = Date().addingTimeInterval(sek)
        while Date() < konec { let s = sost(); if usl(s) { return s }; usleep(100_000) }
        proval("не дождались: \(chto). Последнее состояние: \(sost())")
        return [:]
    }
    func proval(_ chto: String) { kadr("proval"); pishi("ПРОВАЛ: " + chto); XCTFail(chto) }
    func chislo(_ v: Any?) -> Double { (v as? NSNumber)?.doubleValue ?? 0 }
    func zvezdy(_ s: [String: Any]) -> [String: Any] { s["zvezdy"] as? [String: Any] ?? [:] }
    func letit(_ s: [String: Any]) -> Bool { chislo(s["letit"]) > 0 && chislo(s["itog"]) == 0 && (s["menu"] as? String) == "" }
    /// Точка страницы (CSS-пиксели) на экране приложения.
    func tochka(_ s: [String: Any], _ x: Any?, _ y: Any?) -> XCUICoordinate {
        let k = app.frame.width / max(1, chislo(s["shir"]))
        return app.coordinate(withNormalizedOffset: .zero).withOffset(CGVector(dx: chislo(x) * k, dy: chislo(y) * k))
    }
    /// Запуск приложения на русском; ждём главный экран с кнопкой «Играть».
    func zapustit() -> [String: Any] {
        zapusk += 1
        guard let u = Bundle(for: Proba.self).url(forResource: "proba", withExtension: "js"), let js = try? String(contentsOf: u, encoding: .utf8) else { proval("нет proba.js"); return [:] }
        app.launchArguments = ["-AppleLanguages", "(ru)", "-AppleLocale", "ru_RU"]
        app.launchEnvironment = ["PROBA_JS": js, "PROBA_FAJL": fajl]
        app.launch()
        let s = zhdat("главный экран, запуск \(zapusk)") { (($0["menu"] as? String) ?? "").contains("dom") && ($0["kn"] as? [String: Any])?["dalshe"] != nil && chislo($0["versiya"]) > 0 }
        sleep(2)  // карта дорисовывается
        return s
    }
    /// Прогресс цел и главный экран его показывает.
    func proverit(_ s: [String: Any], _ kogda: String) {
        let zv = zvezdy(s), summa = Int(zv.values.reduce(0) { $0 + chislo($1) }), tekst = s["tekst"] as? String ?? ""
        pishi("\(kogda): звёзды \(zv), блок \(s["blok"] ?? "нет"), запас \(s["zapas"] ?? "нет"), на экране «\(tekst)»")
        if zv["1.1"] == nil || chislo((s["blok"] as? [String: Any])?["uroven"]) != 1 { proval("\(kogda): прогресс потерян") }
        if !tekst.contains("★ \(summa)") { proval("\(kogda): главный экран не показывает ★ \(summa)") }
    }

    func testBojIProgress() throws {
        continueAfterFailure = false
        try? FileManager.default.createDirectory(atPath: papka, withIntermediateDirectories: true)
        let okr = ProcessInfo.processInfo.environment
        pishi("симулятор: \(okr["SIMULATOR_DEVICE_NAME"] ?? "?"), iOS \(okr["SIMULATOR_RUNTIME_VERSION"] ?? "?")")
        var s = zapustit()
        pishi("игра: \(s["igra"] ?? "?"), версия \(Int(chislo(s["versiya"]))), страница \(Int(chislo(s["shir"])))×\(Int(chislo(s["vys"]))), экран \(Int(app.frame.width))×\(Int(app.frame.height)); первый запуск: звёзды \(zvezdy(s)), запас \(s["zapas"] ?? "нет"), на экране «\(s["tekst"] ?? "")»")
        if (s["igra"] as? String) != "svobodno" || chislo(s["versiya"]) <= 195 { proval("собрана не та игра или номер версии застыл") }
        if !zvezdy(s).isEmpty { proval("первый запуск не чистый") }
        kadr("sim_glavnyj")
        let kn = (s["kn"] as? [String: Any])?["dalshe"] as? [Any] ?? []
        tochka(s, kn.first, kn.last).tap()
        _ = zhdat("поле боя") { ($0["menu"] as? String) == "" && chislo($0["t"]) > 0.5 }
        // бой: из самой полной своей планеты тянем в самую слабую чужую, пока партия не кончится
        var zalpov = 0, kadrBoya = false
        let konec = Date().addingTimeInterval(240)
        while Date() < konec {
            s = sost()
            if chislo(s["itog"]) != 0 { break }
            let doma = (s["doma"] as? [[String: Any]]) ?? []
            guard let iz = doma.filter({ chislo($0["v"]) == 1 && chislo($0["n"]) >= 2 }).max(by: { chislo($0["n"]) < chislo($1["n"]) }),
                  let v = doma.filter({ chislo($0["v"]) != 1 }).min(by: { chislo($0["n"]) < chislo($1["n"]) }) else { usleep(200_000); continue }
            tochka(s, iz["x"], iz["y"]).press(forDuration: 0.05, thenDragTo: tochka(s, v["x"], v["y"]), withVelocity: .fast, thenHoldForDuration: 0)
            zalpov += 1
            if !kadrBoya { let bylo = letit(sost()); kadr("sim_boj"); kadrBoya = bylo && letit(sost()) }  // залп летел и до кадра, и после
        }
        if !kadrBoya { proval("залп в полёте в кадр не попал") }
        s = zhdat("победа и запись звёзд", 20) { chislo($0["itog"]) != 0 && (chislo($0["itog"]) != 1 || self.zvezdy($0)["1.1"] != nil) }
        let ms = Int(Date().timeIntervalSince1970 * 1000 - chislo(s["t_zv"]))
        app.terminate()
        if chislo(s["itog"]) != 1 { proval("бой 1.1 проигран") }
        pishi("бой 1.1: победа за \(zalpov) залпов настоящим пальцем, \(Int(chislo(s["t"]))) с партии; приложение убито через \(ms) мс после того, как сценарий увидел запись звёзд")

        s = zapustit()
        proverit(s, "запуск 2, после убийства")
        kadr("sim_karta_do")
        app.terminate()

        // iOS стёрла данные сайта: удаляем папки WebsiteData в контейнере приложения
        let wk = try String(contentsOfFile: fajl + ".dom", encoding: .utf8) + "/Library/WebKit"
        let vse = FileManager.default.subpaths(atPath: wk) ?? [], sterto = vse.filter { $0.hasSuffix("WebsiteData") }
        for p in sterto { try? FileManager.default.removeItem(atPath: wk + "/" + p) }
        pishi("стёрты данные сайта: папок WebsiteData \(sterto.count), всего путей в Library/WebKit было \(vse.count), localStorage среди них \(vse.contains { $0.lowercased().contains("localstorage") } ? "был" : "НЕ НАЙДЕН")")
        if sterto.isEmpty { proval("папка WebsiteData не найдена в \(wk)") }
        s = zapustit()
        proverit(s, "запуск 3, данные сайта стёрты")
        let z = s["zapas"] as? [String: Any] ?? [:]
        if (z["put"] as? String) != "vosstanovil" || chislo(z["n_tel"]) != 0 { proval("localStorage не был стёрт или прогресс вернул не родной запас") }
        kadr("sim_karta_posle")
        pishi("ИТОГ: зелёное")
    }
}
