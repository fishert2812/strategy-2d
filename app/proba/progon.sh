#!/usr/bin/env bash
# Прогон пробы в симуляторе (.github/workflows/ios.yml, рабочая папка app/ios/App): включить симулятор, дождаться тишины, пройти Proba.swift.
# Паспорт, кадры и журналы — в /tmp/neon_proba.
set -eo pipefail
P=/tmp/neon_proba; U=$(cat udid.txt); rm -rf $P; mkdir -p $P
mashina() { echo "$1: $(uptime | sed 's/.*load/load/') | $(ps -Aro pcpu,rss,comm | sed -n 2,5p | awk '{c=$1; m=$2; $1=$2=""; n=split($0,q,"/"); printf "%s %s%% %d МБ; ", q[n], c, m/1024}')"; }
# 24.12 проба «висела» из-за машины, а не игры: симулятор включали до сборки, его первые службы и Spotlight забивали 3 ядра
# (нагрузка 130–200), приложение не запускалось вовсе, журнал пропадал. Поэтому: включаем после сборки, без Spotlight, ждём тишины.
sudo mdutil -a -i off > /dev/null 2>&1 || true
vklyuchit() {
  xcrun simctl boot $U || true
  xcrun simctl bootstatus $U -b > $P/vklyuchenie.log 2>&1 & B=$!
  for i in $(seq 1 96); do sleep 5; [ $((i % 12)) -eq 0 ] && mashina "включение, $((i / 12)) мин"
    kill -0 $B 2>/dev/null || [ "$(sysctl -n vm.loadavg | awk '{print ($2 < 12)}')" != 1 ] || break; done
  kill -9 $B 2>/dev/null || true; mashina "симулятор включён через $((i * 5)) с"
}
# Свой предел: timeout-minutes зависшую пробу не снимал (прогон 51559767878: 37 минут). Код 7 — тест даже не начался за 5 минут: это машина, не игра.
probeg() {
  xcodebuild test-without-building -project App.xcodeproj -scheme Proba -configuration Debug -sdk iphonesimulator \
    -destination "id=$U" -derivedDataPath build CODE_SIGNING_ALLOWED=NO > $P/xcodebuild.log 2>&1 & X=$!
  for i in $(seq 1 192); do
    kill -0 $X 2>/dev/null || { wait $X; return $?; }
    [ $((i % 12)) -eq 0 ] && { mashina "проба, $((i / 12)) мин"; tail -1 $P/pasport.txt 2>/dev/null; }
    [ $i -ge 60 ] && [ ! -s $P/pasport.txt ] && { kill -9 $X; return 7; }
    sleep 5
  done
  kill -9 $X; return 8
}
vklyuchit; k=0; probeg || k=$?
if [ $k != 0 ] && [ ! -s $P/pasport.txt ]; then  # паспорт пуст — до игры дело не дошло («Timed out waiting for AX loaded», 24.12)
  tail -8 $P/xcodebuild.log; echo "тест не начался (код $k), включаю симулятор заново (один раз)"
  xcrun simctl shutdown $U & sleep 30; vklyuchit; k=0; probeg || k=$?
fi
[ $k = 0 ] || [ -s $P/pasport.txt ] || k=7
[ $k = 0 ] || { tail -60 $P/xcodebuild.log; case $k in 7) echo "ПРОВАЛ: симулятор не запустил тест дважды, игру не проверили";; 8) echo "ПРОВАЛ: проба не закончилась за 16 минут, снята";; *) echo "ПРОВАЛ: проба в симуляторе";; esac; exit 1; }
