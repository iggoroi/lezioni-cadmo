import {
  Column,
  Entity,
  EntityManager,
  PrimaryGeneratedColumn,
} from "typeorm";

@Entity({ name: "libro" })
export class Libro {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column({ type: "text" })
  titolo!: string;

  @Column({ type: "varchar", length: 32, unique: true })
  isbn!: string;

  @Column({ type: "int" })
  anno!: number;
}

export async function creaLibro(
  manager: EntityManager,
  dati: { titolo: string; isbn: string; anno: number },
): Promise<number> {
  const libro = manager.create(Libro, dati);
  const salvato = await manager.save(libro);
  return salvato.id;
}

export async function trovaPerIsbn(
  manager: EntityManager,
  isbn: string,
): Promise<{ titolo: string; anno: number } | null> {
  const libro = await manager.findOne(Libro, { where: { isbn } });
  if (!libro) return null;
  return { titolo: libro.titolo, anno: libro.anno };
}

export async function elencaTitoli(manager: EntityManager): Promise<string[]> {
  const libri = await manager.find(Libro, { order: { titolo: "ASC" } });
  return libri.map((libro) => libro.titolo);
}
