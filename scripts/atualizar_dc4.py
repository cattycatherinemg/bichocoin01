#!/usr/bin/env python3
# Agente DC-4: busca os 3 sorteios diarios de Washington e atualiza resultados.json.
# Fonte de leitura: LotteryUSA (resultados conferidos contra a DC Lottery oficial).
# Roda no GitHub Actions depois de cada sorteio; sem resultado novo, nao muda nada.
import json, re, sys, urllib.request
from datetime import datetime

FONTES = [("13h50", "https://www.lotteryusa.com/district-of-columbia/dc-4-midday/year"),
          ("19h50", "https://www.lotteryusa.com/district-of-columbia/dc-4/year"),
          ("23h30", "https://www.lotteryusa.com/district-of-columbia/dc-4-night/year")]
MESES = {m: i + 1 for i, m in enumerate(
    ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"])}

def extrair(html, hora):
    texto = re.sub(r"<[^>]+>", " ", html)
    achados = []
    for dia, mes, ano, milhar in re.findall(
            r"(?:Mon|Tue|Wed|Thu|Fri|Sat|Sun)[a-z]*,?\s+(\d{1,2})\s+([A-Z][a-z]{2})[a-z]*\s+(\d{4})\D{0,40}?(\d{4})\b", texto):
        achados.append((datetime(int(ano), MESES[mes], int(dia)), hora, milhar))
    # formato alternativo: Dec 15, 2026 ... 7179
    for mes, dia, ano, milhar in re.findall(
            r"([A-Z][a-z]{2})[a-z]*\s+(\d{1,2}),\s+(\d{4})\D{0,40}?(\d{4})\b", texto):
        if mes in MESES:
            achados.append((datetime(int(ano), MESES[mes], int(dia)), hora, milhar))
    return achados

def main():
    todos = []
    for hora, url in FONTES:
        req = urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0 BichoCoin-DC4"})
        html = urllib.request.urlopen(req, timeout=30).read().decode("utf-8", "ignore")
        achados = extrair(html, hora)
        if not achados:
            print(f"sem resultados em {url}", file=sys.stderr); return 1
        todos += achados
    ordem = {"13h50": 0, "19h50": 1, "23h30": 2}
    todos = sorted(set(todos), key=lambda x: (x[0], ordem[x[1]]))
    ultimos = todos[-3:]
    data, hora, milhar = ultimos[-1]
    with open("resultados.json", encoding="utf-8") as f:
        dados = json.load(f)
    novo = {"milhar": milhar,
            "quando": f"{data:%d/%m/%Y} · {hora} ET",
            "fonte": "https://dclottery.com/games/dc-4",
            "anteriores": [{"milhar": m, "quando": f"{d:%d/%m/%Y} · {h} ET"}
                           for d, h, m in ultimos[:-1]]}
    if dados.get("dc4") == novo:
        print("DC-4 sem mudanca:", milhar); return 0
    dados["dc4"] = novo
    dados["atualizado"] = f"{data:%Y-%m-%d}"
    with open("resultados.json", "w", encoding="utf-8") as f:
        json.dump(dados, f, ensure_ascii=False, indent=1)
    print("DC-4 atualizado:", novo["quando"], milhar); return 0

if __name__ == "__main__":
    raise SystemExit(main())
