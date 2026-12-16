import Capacitor
import GameKit

/// Game Center для «Неона»: тихий вход, отправка числа в таблицу, показ таблицы.
/// Игра зовёт его как window.Capacitor.Plugins.GameCenter (proby/neon/gamecenter.js).
/// Окно входа Apple сами не открываем: если игрок не вошёл в Game Center, игра идёт как раньше.
@objc(GameCenterPlugin)
public class GameCenterPlugin: CAPPlugin, CAPBridgedPlugin, GKGameCenterControllerDelegate {
    public let identifier = "GameCenterPlugin"
    public let jsName = "GameCenter"
    public let pluginMethods: [CAPPluginMethod] = [
        CAPPluginMethod(name: "vojti", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "otpravit", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "pokazat", returnType: CAPPluginReturnPromise)
    ]
    private var zhdut: [CAPPluginCall] = []
    private var sprosili = false

    private func otvet() -> [String: Any] {
        let p = GKLocalPlayer.local
        return ["voshel": p.isAuthenticated, "imya": p.isAuthenticated ? p.displayName : ""]
    }

    /// Вход без окна. Ответ: { voshel, imya }. Ошибки не бывает: «не вошёл» — обычный ответ.
    @objc public func vojti(_ call: CAPPluginCall) {
        DispatchQueue.main.async {
            if GKLocalPlayer.local.isAuthenticated || self.sprosili && self.zhdut.isEmpty {
                call.resolve(self.otvet())
                return
            }
            self.zhdut.append(call)
            if self.sprosili { return }
            self.sprosili = true
            GKLocalPlayer.local.authenticateHandler = { [weak self] _, _ in
                guard let self = self else { return }
                DispatchQueue.main.async {
                    let z = self.zhdut
                    self.zhdut = []
                    for c in z { c.resolve(self.otvet()) }
                }
            }
        }
    }

    /// Отправить число в таблицу: { tablica: "id", ochki: 123 }.
    @objc public func otpravit(_ call: CAPPluginCall) {
        guard let tablica = call.getString("tablica"), let ochki = call.getInt("ochki") else {
            call.reject("нужны tablica и ochki")
            return
        }
        DispatchQueue.main.async {
            guard GKLocalPlayer.local.isAuthenticated else {
                call.reject("игрок не вошёл в Game Center")
                return
            }
            GKLeaderboard.submitScore(ochki, context: 0, player: GKLocalPlayer.local, leaderboardIDs: [tablica]) { oshibka in
                if let o = oshibka { call.reject(o.localizedDescription) } else { call.resolve(["ok": true]) }
            }
        }
    }

    /// Показать таблицу Apple поверх игры: { tablica: "id" }.
    @objc public func pokazat(_ call: CAPPluginCall) {
        guard let tablica = call.getString("tablica") else {
            call.reject("нужна tablica")
            return
        }
        DispatchQueue.main.async {
            guard GKLocalPlayer.local.isAuthenticated, var vc = self.bridge?.viewController else {
                call.reject("игрок не вошёл в Game Center")
                return
            }
            while let verh = vc.presentedViewController { vc = verh } // поверх игры уже может стоять окно (реклама, покупка)
            let okno = GKGameCenterViewController(leaderboardID: tablica, playerScope: .global, timeScope: .allTime)
            okno.gameCenterDelegate = self
            vc.present(okno, animated: true) { call.resolve(["ok": true]) }
        }
    }

    public func gameCenterViewControllerDidFinish(_ gameCenterViewController: GKGameCenterViewController) {
        gameCenterViewController.dismiss(animated: true)
    }
}
