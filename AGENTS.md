# Neon Arcade

## Spuštění

- Otevři `neon-arcade/dist/index.html` přímo v prohlížeči. Hra funguje offline bez serveru, instalace závislostí a sestavení.
- `neon-arcade/dist/` obsahuje přímo zdrojové soubory hry. Používej relativní cesty a zachovej funkčnost při otevření z disku přes `file://`.
- Projekt udržuj lokálně. Nasazení, publikování nebo služby vyžadující připojení přidávej jen na výslovnou žádost uživatele.

## Kde upravovat

Cesty v této části jsou relativní k `neon-arcade/dist/`.

- `index.html` a `arcade.css` obsahují rozhraní, dialogy, responzivní rozložení a CRT efekt.
- `core.js` definuje katalog 17 automatů, čtyři zóny, kreslicí pomůcky a zvuk přes Web Audio API.
- `hall.js` vykresluje mapu a řeší pohyb, kolize a interakce v herně.
- `arcade.js` propojuje dialogy, vstupy, herní smyčku, žetony a ukládání výsledků.
- `games/classics.js`, `games/puzzles.js`, `games/sports.js` a `games/casino.js` registrují minihry v `Arcade.engines`. ID automatu v katalogu odpovídá klíči tohoto registru. Pořadí skriptů v `index.html` načítá jádro před minihrami a společné rozhraní až po nich.

Text v rozhraní piš česky. Při úpravách kreslení zachovej ostrý pixel art a možnost vypnout CRT efekt. Při úpravách ukládání zachovej čitelnost existujících dat v `localStorage` pod klíčem `neon-arcade-save-1`. Změny žetonů a výsledků veď přes společné rozhraní v `arcade.js`, aby se kolo vyúčtovalo právě jednou.

## Ověření změn

Syntax JavaScriptu ověř v PowerShellu z kořene projektu, pokud je dostupný Node.js:

```powershell
Get-ChildItem -LiteralPath 'neon-arcade/dist' -Recurse -Filter '*.js' |
    ForEach-Object {
        node --check $_.FullName
        if ($LASTEXITCODE -ne 0) { throw "Chyba syntaxe v $($_.FullName)" }
    }
```

Otevři hru z disku a ověř změněnou funkci v prohlížeči. U změn společného rozhraní vyzkoušej pohyb v herně, otevření automatu z mapy i katalogu, ovládání hry a návrat přes Esc. U změn žetonů nebo skóre ověř změnu stavu po dohrání či opuštění kola a po obnovení stránky. U změn vzhledu zkontroluj široké i úzké okno a dotykové ovládání, pokud se ho úprava týká.
