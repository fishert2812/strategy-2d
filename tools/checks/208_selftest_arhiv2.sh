#!/usr/bin/env bash
# вес: 2200
# selftest_arhiv2: самопроверки сторожей «Заплыва», часть 2 из 3 (tools/selftest_arhiv.sh). Ночью, если код архива или его проверок изменился.
set -u
. "$(dirname "${BASH_SOURCE[0]}")/../check_mode.sh"; run_in || exit 0
bash tools/selftest_arhiv.sh 2 3
