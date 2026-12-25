import XCTest

/// Проба в симуляторе (.github/workflows/ios.yml, цель добавляет cel.rb): настоящий палец проходит вход со вспышкой, меню «вся сеть» и бой 1.1,
/// приложение убивают (SIGKILL из соседнего потока) сразу после записи звёзд и запускают снова, потом стирают данные сайта WKWebView и запускают ещё раз.
/// Состояние игры читает сценарий proba.js (только сборка Debug). Кадры и паспорт — в /tmp/neon_proba на машине сборки.
final class Proba: XCTestCase {
    let papka = "/tmp/neon_proba"
    let app = XCUIApplication()
    static var bylo = 0        // сколько взятых боёв главный экран показал в прошлый раз
    static var zapusk = 0      // общий на оба теста: у каждого запуска приложения свой файл состояния
    static var nomer = ""  // номер телефона в журнале: robot и три знака, один на все запуски
    var masshtab: CGFloat = 1  // точек экрана на CSS-пиксель страницы
    var fajl: String { "\(papka)/sost\(Proba.zapusk).json" }
    func tekst(_ imya: String) -> String { (try? String(contentsOfFile: "\(papka)/\(imya)", encoding: .utf8)) ?? "" }

    func pishi(_ s: String) {
        try? (tekst("pasport.txt") + s.replacingOccurrences(of: "\n", with: "") + "\n").write(toFile: papka + "/pasport.txt", atomically: true, encoding: .utf8)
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
    func dom() -> [String] { tekst("sost\(Proba.zapusk).json.dom").components(separatedBy: "\n") }  // контейнер и pid приложения
    /// Точка страницы (CSS-пиксели) на экране приложения.
    func tochka(_ x: Any?, _ y: Any?) -> XCUICoordinate {
        app.coordinate(withNormalizedOffset: .zero).withOffset(CGVector(dx: chislo(x) * masshtab, dy: chislo(y) * masshtab))
    }
    /// Что страница увидела от пальца после мига t (мс страницы): касание темноты на входе сюда не попадает.
    func sobPosle(_ t: Double) -> String {
        let q = (sost()["sob"] as? String ?? "").split(separator: " ").map(String.init)
        return stride(from: 0, to: q.count - 1, by: 2).filter { (Double(q[$0]) ?? 0) > t }.map { q[$0] + " " + q[$0 + 1] }.joined(separator: " ")
    }
    /// Запуск приложения на русском; первый вход — темнота, касаемся её; ждём главный экран с кнопкой «Играть».
    func zapustit() -> [String: Any] {
        Proba.zapusk += 1
        guard let u = Bundle(for: Proba.self).url(forResource: "proba", withExtension: "js"), let js = try? String(contentsOf: u, encoding: .utf8) else { proval("нет proba.js"); return [:] }
        app.launchArguments = ["-AppleLanguages", "(ru)", "-AppleLocale", "ru_RU"]
        app.launchEnvironment = ["PROBA_JS": js, "PROBA_FAJL": fajl]
        app.launch()
        // 240 с: у холодного симулятора видеочип бывает занят минутами (23.12: 3 кадра за 120 с, потом страница ожила); сколько ждали, пишет паспорт
        let nachalo = Date()
        func dozhdalis(_ q: [String: Any], _ menu: String) -> Bool { (q["menu"] as? String) == menu && chislo(q["versiya"]) > 0 && chislo(q["kadrov"]) >= 40 }
        var s = zhdat("главный экран или темнота первого входа, запуск \(Proba.zapusk)", 240) { dozhdalis($0, "dom") || dozhdalis($0, "tma") }
        masshtab = app.frame.width / max(1, chislo(s["shir"]))
        if (s["menu"] as? String) == "tma" {
            pishi("запуск \(Proba.zapusk): темнота первого входа через \(Int(Date().timeIntervalSince(nachalo))) с, касаюсь")
            sleep(1)
            tochka(chislo(s["shir"]) / 2, chislo(s["vys"]) / 2).tap()
            s = zhdat("меню после вспышки, запуск \(Proba.zapusk)", 90) { dozhdalis($0, "dom") }
        }
        pishi("запуск \(Proba.zapusk): \((s["seti"] as? Bool) == true ? "меню «вся сеть»" : "прежний главный экран") через \(Int(Date().timeIntervalSince(nachalo))) с, кадров \(Int(chislo(s["kadrov"]))), самый долгий кадр \(Int(chislo(s["dolgij"]))) мс, странице \(Int(chislo(s["stranice"]))) мс\(chislo(s["mig"]) > 0 ? "; до меню \(Int(chislo(s["mig"]))) мс был виден прежний главный" : "")")
        // письма робота не должны считаться письмами игрока (proby/neon/robot_zhurnala.mjs)
        let nomer = s["igrok"] as? String ?? ""
        if !nomer.hasPrefix("robot") { proval("номер телефона пробы «\(nomer)», а должен начинаться с robot: сводка примет пробу за игрока") }
        if !Proba.nomer.isEmpty && nomer != Proba.nomer { proval("номер телефона пробы сменился: был \(Proba.nomer), стал \(nomer)") }
        Proba.nomer = nomer
        sleep(2)  // заставка гаснет, карта дорисовывается: ждём 40 кадров страницы и ещё 2 с
        if let o = sost()["oshibka"] as? String, !o.isEmpty { proval("игра показала ошибку на главном экране, запуск \(Proba.zapusk): \(o)") }
        return s
    }
    /// Прогресс цел и главный экран его показывает.
    func proverit(_ s: [String: Any], _ kogda: String) {
        let zv = zvezdy(s), tekst = s["tekst"] as? String ?? ""
        pishi("\(kogda): звёзды \(zv), блок \(s["blok"] ?? "нет"), запас \(s["zapas"] ?? "нет"), на экране «\(tekst)»")
        if zv["1.1"] == nil || chislo((s["blok"] as? [String: Any])?["uroven"]) != 1 { proval("\(kogda): прогресс потерян") }
        // новое меню показывает счёт взятых боёв, прежний главный — ★; проба держит одно: прогресс есть и не уменьшился
        let naKarte = chislo(s["schet"]) >= 0 ? Int(chislo(s["schet"])) : tekst.range(of: "★ [0-9]+", options: .regularExpression).flatMap { Int(tekst[$0].dropFirst(2)) } ?? 0
        if naKarte < max(1, Proba.bylo) { proval("\(kogda): на главном экране счёт \(naKarte), а было не меньше \(max(1, Proba.bylo))") }
        Proba.bylo = naKarte
    }

    override func setUp() { continueAfterFailure = false; try? FileManager.default.createDirectory(atPath: papka, withIntermediateDirectories: true) }

    /// Первый запуск и бой 1.1. Звёзды записаны — сторож убивает приложение; жест, попавший на убитое приложение, обрывает этот тест без провала.
    func testA_Boj() {
        let okr = ProcessInfo.processInfo.environment
        pishi("симулятор: \(okr["SIMULATOR_DEVICE_NAME"] ?? "?"), iOS \(okr["SIMULATOR_RUNTIME_VERSION"] ?? "?")")
        var s = zapustit()
        pishi("игра: \(s["igra"] ?? "?"), версия \(Int(chislo(s["versiya"]))), страница \(Int(chislo(s["shir"])))×\(Int(chislo(s["vys"]))) (в миг загрузки \(s["shir0"] ?? "?")), экран \(Int(app.frame.width))×\(Int(app.frame.height)); первый запуск: звёзды \(zvezdy(s)), запас \(s["zapas"] ?? "нет"), на экране «\(s["tekst"] ?? "")»")
        if (s["igra"] as? String) != "svobodno" || chislo(s["versiya"]) <= 195 { proval("собрана не та игра или номер версии застыл") }
        if !zvezdy(s).isEmpty { proval("первый запуск не чистый") }
        // кадра главного экрана здесь нет нарочно: сразу после первого запуска служба снимков симулятора не отвечала и обрывала тест (прогоны 51230579449 и 51232768005)
        let kn = (s["kn"] as? [String: Any])?["dalshe"] as? [Any] ?? []
        let t0 = chislo(sost()["stranice"])
        tochka(kn.first, kn.last).tap()
        // бой не начался за 15 с: страница касание видела — это ошибка игры, красное; не видела ничего — касание потерял симулятор, повторяем один раз
        let dokogo = Date().addingTimeInterval(15)
        while Date() < dokogo && (sost()["boj"] as? Bool) != true { usleep(100_000) }
        if (sost()["boj"] as? Bool) != true {
            let sob = sobPosle(t0)
            if !sob.isEmpty { proval("касание «Играть» дошло до страницы, а бой не начался: \(sob); экран: \(sost()["okno"] as? String ?? "")") }
            pishi("касание «Играть» до страницы не дошло (симулятор), повторяю")
            tochka(kn.first, kn.last).tap()
        }
        pishi("касание «Играть»: \(sobPosle(t0)); экран: \(sost()["okno"] as? String ?? "")")
        _ = zhdat("поле боя") { ($0["boj"] as? Bool) == true && chislo($0["t"]) > 0.5 }
        // сторож в соседнем потоке: звёзды записаны — приложение убито тут же, не дожидаясь конца жеста
        let pid = Int32(dom().last ?? "") ?? 0
        DispatchQueue.global().async {
            while true {
                let z = self.sost()
                if self.zvezdy(z)["1.1"] != nil {
                    if kill(pid, SIGKILL) == 0 { try? "\(Int(Date().timeIntervalSince1970 * 1000 - self.chislo(z["t_zv"]))) \(pid) \(Int(self.chislo(z["t"])))".write(toFile: self.papka + "/ubit.txt", atomically: true, encoding: .utf8) }
                    return
                }
                usleep(20_000)
            }
        }
        // кадр боя — тоже из соседнего потока, пока палец занят жестом: в полёте не меньше 5 искр до кадра и хоть одна после
        DispatchQueue.global().async {
            while self.tekst("ubit.txt").isEmpty {
                usleep(50_000)
                let n = Int(self.chislo(self.sost()["letit"]))
                if n < 5 { continue }
                let k = XCUIScreen.main.screenshot().pngRepresentation, m = Int(self.chislo(self.sost()["letit"]))
                if m < 1 { continue }
                try? k.write(to: URL(fileURLWithPath: self.papka + "/sim_boj.png"))
                try? "до кадра летело \(n) искр, после \(m)".write(toFile: self.papka + "/boj.txt", atomically: true, encoding: .utf8)
                return
            }
        }
        // бой: из самой полной своей планеты тянем в самую слабую чужую, пока приложение не убито. Медленная машина стреляет раз в 3–4 с и может проиграть
        // (24.12, прогон 51624638167): проигранный бой не поломка, жмём «Ещё раз», как игрок. Сколько проиграно, пишет паспорт
        var proigrano = 0
        let konec = Date().addingTimeInterval(300), myagko = XCTExpectedFailure.Options()
        myagko.isStrict = false
        XCTExpectFailure("приложение убито посреди жеста", options: myagko) {
            while Date() < konec && tekst("ubit.txt").isEmpty {
                s = sost()
                if chislo(s["itog"]) == 2, let e = (s["kn"] as? [String: Any])?["eshche"] as? [Any] {
                    proigrano += 1; pishi("бой проигран (\(proigrano)), жму «Ещё раз»: \(tekst("zalpy.txt").count) залпов")
                    sleep(3); tochka(e.first, e.last).tap(); sleep(3); continue
                }
                let doma = (s["doma"] as? [[String: Any]]) ?? []
                guard chislo(s["itog"]) == 0, let iz = doma.filter({ chislo($0["v"]) == 1 && chislo($0["n"]) >= 2 }).max(by: { chislo($0["n"]) < chislo($1["n"]) }),
                      let v = doma.filter({ chislo($0["v"]) != 1 }).min(by: { chislo($0["n"]) < chislo($1["n"]) }) else { usleep(200_000); continue }
                tochka(iz["x"], iz["y"]).press(forDuration: 0.05, thenDragTo: tochka(v["x"], v["y"]), withVelocity: .fast, thenHoldForDuration: 0)
                try? (tekst("zalpy.txt") + "+").write(toFile: papka + "/zalpy.txt", atomically: true, encoding: .utf8)
            }
        }
    }

    /// После убийства: прогресс цел; данные сайта стёрты — прогресс цел.
    func testB_Progress() {
        let ubit = tekst("ubit.txt").components(separatedBy: " "), boj = tekst("boj.txt")
        if ubit.count < 3 { proval("бой 1.1 не выигран, звёзды не записаны или приложение не убилось: \(sost())") }
        if !boj.contains("после") || !FileManager.default.fileExists(atPath: papka + "/sim_boj.png") { proval("залп в полёте в кадр не попал: \(boj)") }
        pishi("бой 1.1: победа настоящим пальцем, залпов \(tekst("zalpy.txt").count), \(ubit[2]) с партии; кадр боя: \(boj)")
        pishi("приложение убито (SIGKILL) через \(ubit[0]) мс после того, как сценарий увидел запись звёзд (сценарий смотрит раз в 100 мс)")
        var s: [String: Any]
        sleep(3)
        if dom().last != ubit[1] {  // незаконченный жест XCUITest сам поднял убитое приложение: это и есть первый запуск после убийства
            proverit(zhdat("главный экран после убийства") { (($0["menu"] as? String) ?? "").contains("dom") }, "после убийства (приложение поднял незаконченный жест)")
        }
        s = zapustit()
        proverit(s, "запуск 2, после убийства")
        kadr("sim_karta_do")
        app.terminate()

        // iOS стёрла данные сайта: удаляем папки WebsiteData в контейнере приложения
        let wk = dom()[0] + "/Library/WebKit"
        let vse = FileManager.default.subpaths(atPath: wk) ?? [], sterto = vse.filter { $0.hasSuffix("WebsiteData") }
        for p in sterto { try? FileManager.default.removeItem(atPath: wk + "/" + p) }
        pishi("стёрты данные сайта: папок WebsiteData \(sterto.count), всего путей в Library/WebKit было \(vse.count), localStorage среди них \(vse.contains { $0.lowercased().contains("localstorage") } ? "был" : "НЕ НАЙДЕН")")
        if sterto.isEmpty { proval("папка WebsiteData не найдена в \(wk)") }
        s = zapustit()
        proverit(s, "запуск 3, данные сайта стёрты")
        let z = s["zapas"] as? [String: Any] ?? [:]
        if (z["put"] as? String) != "vosstanovil" || chislo(z["n_tel"]) != 0 { proval("localStorage не был стёрт или прогресс вернул не родной запас") }
        kadr("sim_karta_posle")
    }

    /// Редкий сбой 22.12: «Играть» молчит. Шесть запусков, в каждом одно касание; события пальца — в паспорт (click* — нажала сама игра, kasanie.js).
    func testC_Kasaniya() {
        if !tekst("pasport.txt").contains("запуск 3, данные сайта стёрты") { proval("до касаний не дошли: прогресс не проверен") }
        let bez = kasaniya(6, "")
        if bez > 1 { proval("до страницы не дошло \(bez) касаний из 6") }
        pishi("ИТОГ: зелёное")
    }
    /// n запусков, в каждом одно касание «Играть». Возвращает, сколько касаний не дошло до страницы; дошло, а бой не начался — красное.
    func kasaniya(_ skolko: Int, _ imya: String) -> Int {
        var bez = 0, sama = 0, molchit = 0
        for n in 1...skolko {
            app.terminate()
            let s = zapustit(), kn = (s["kn"] as? [String: Any])?["dalshe"] as? [Any] ?? []
            let t0 = chislo(sost()["stranice"])
            tochka(kn.first, kn.last).tap()
            let d = Date().addingTimeInterval(15)
            while Date() < d && (sost()["boj"] as? Bool) != true { usleep(100_000) }
            let q = sost(), sob = sobPosle(t0), da = (q["boj"] as? Bool) == true
            pishi("касание \(n) из \(skolko) \(imya): бой \(da ? "ДА" : "НЕТ"); страница видела: \(sob.isEmpty ? "ничего" : sob)")
            if sob.contains("click*:igrat") { sama += 1 }  // «click*:dalshe» — новое меню само зовёт прежнюю кнопку, это не запас
            if da { continue }
            if sob.isEmpty { bez += 1 } else { molchit += 1; proval("касание \(n) \(imya): палец дошёл до страницы, а бой не начался: \(sob)") }
        }
        pishi("ИТОГ КАСАНИЙ \(imya): \(skolko), до страницы не дошло \(bez), дошло и промолчало \(molchit), игра нажала сама \(sama)")
        return bez
    }
}
