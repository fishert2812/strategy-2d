#!/usr/bin/env bash
# ustanovka: неон ставится на телефон ярлыком — у /neon/ и /neon1/ свой манифест (своя папка, без адресной строки,
# вертикально), значки 192/512/maskable, сервис-воркер «сначала сеть»; имена ярлыков разные. Плюс самопроверка на поломках.
set -u
. "$(dirname "${BASH_SOURCE[0]}")/../check_mode.sh"; run_in fast || exit 0
python3 tools/web/ustanovka.py && python3 tools/web/ustanovka.py --samoproverka
