---
id: g5-viste
giorno: 5
ordine: 1
titolo: View e riepilogo
minuti: 45
obiettivi:
  - Mappare una view e una tabella di riepilogo
  - Sapere chi le crea, visto che synchronize è spento
  - Ricalcolare il riepilogo con un QueryRunner
  - Leggere un piano, prima e dopo un indice
---

Una view è una query con un nome. MySQL non ha le materialized view: il riepilogo `andamento_prestiti` è una tabella, scritta da una `INSERT ... SELECT` e ferma finché non la ricalcolate. La view è sempre fresca e costa a ogni lettura. La tabella è veloce e può essere vecchia.

:::snippet apps/server/src/entities/viste.ts viste
:::

Il decoratore descrive come TypeORM legge. A creare l'oggetto nel database è la migrazione:

:::snippet apps/server/src/migrations/1732300003000-viste.ts sql-viste
:::

`@ViewColumn({ name: "copia_id" })` lega la proprietà all'alias della view. `andamento_prestiti` non è una view: è un `@Entity` sulla tabella che il refresh riempie.

`copie_disponibili` è la fonte giusta per "che cosa posso prestare ora". Ricalcola. `andamento_prestiti` aggrega per categoria e non si ricalcola da sola: dopo un prestito il report mente, finché qualcuno non esegue il refresh.

:::snippet apps/server/src/servizi/report.ts refresh
:::

Il refresh svuota la tabella e la riscrive. Qui l'aggregato è piccolo. Il pulsante sta sul banco, nella parte dei report.

## Piani

Diciotto libri non bastano a far preferire un indice a una scansione. Lo script `scripts/prestazioni.sql` crea trentamila righe in una tabella temporanea, mostra il piano, crea un indice, mostra il piano. La tabella sparisce con la sessione. Non tocca il catalogo.

Da PowerShell, nella cartella del corso:

```powershell
Get-Content -Raw scripts/prestazioni.sql | docker compose exec -T db mysql -uaula -paula --table cadmo
```

Guardate la scansione della tabella contro la ricerca sull'indice. Un indice su una colonna che vale quasi sempre la stessa cosa può restare inutilizzato: il pianificatore fa i conti, non esaudisce il decoratore `@Index`.

:::database
Le view si vedono in Adminer insieme alle tabelle. Una `INSERT` su `copie_disponibili` non è lo scopo: è una view di lettura. I prestiti si inseriscono su `prestito`.
:::
