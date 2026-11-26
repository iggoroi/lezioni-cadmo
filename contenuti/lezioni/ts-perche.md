---
id: ts-perche
giorno: 0
ordine: 1
titolo: Prima del database
minuti: 15
obiettivi:
  - Dire che cosa controlla TypeScript e che cosa lascia a MySQL
  - Riconoscere un any che spegne il controllo
  - Sapere perché in Cadmo un prezzo decimal è una stringa
---

Prima di TypeORM. È il vocabolario con cui sono scritte le entità. Se il tipo non si legge, il decoratore sembra magia.

## Che cosa firma il compilatore

TypeScript rifiuta un programma incoerente prima che parta. Non apre connessioni, non crea tabelle, non sa se un isbn è già nel catalogo. Quello lo farà MySQL. Qui si decide se il valore che passate a una funzione ha la forma promessa.

`strict` è acceso nel `tsconfig` del server. Non si spegne per far passare un esercizio. Se il compilatore tace, non avete ancora parlato con il database.

:::attenzione
Un esercizio può compilare e fallire la verifica. La verifica chiama le funzioni. Il compilatore non le esegue.
:::

## any è una resa

`any` accetta tutto e da lì non dice più niente. Potete leggere `.titolo` su un numero e nessuno protesta. `unknown` è l'opposto: finché non restringete il tipo, non potete usarlo. Se non sapete il tipo, partite da `unknown`.

## Il prezzo non è un number

Su `libro` la colonna `prezzo` è `decimal(8,2)`. Nel tipo TypeScript del banco è `string`, per esempio `"12.50"`. Un `number` di JavaScript non tiene i decimali in modo affidabile, e il driver di MySQL restituisce i decimal come testo. Lo rivedrete sull'entità. Oggi basta non convertirlo al volo senza decidere il formato.

:::ricorda
Il tipo descrive il valore nel programma. Il vincolo descrive la riga nel database. Sono due controlli, e nessuno dei due sostituisce l'altro.
:::
