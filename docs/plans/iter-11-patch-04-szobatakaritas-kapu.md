# Iteráció 11 – patch-04: szobatakarítás-kapu

- A Pityu és Bob játék naponta egyszer megkérdezi: „Kitakarítottad a szobádat?” (`RoomGate.vue`).
- Nem esetén kipipálható lista. Igen esetén a szerver (`server/api/szoba-kerdes.post.ts`) ntfy.sh értesítést küld a felnőttnek,
  két gombbal. A gomb a kérés saját, véletlen nevű csatornájára válaszol, ezt figyeli a játék (6 mp-enként).
- Engedély az adott napra, az adott készüléken szól (localStorage). Újratöltéskor a függő kérésre vár tovább.
- Beállítás a Vercelen: `NUXT_NTFY_TOPIC` = hosszú, kitalálhatatlan csatornanév (titok, ne kerüljön a repóba);
  `NUXT_NTFY_TOKEN` nem kötelező. Beállítás nélkül az „Igen” rögtön nyitja a játékot.
- Ha az üzenet kétszer sem megy el, a játék kinyílik. Nem biztonsági zár: motiválni való.
