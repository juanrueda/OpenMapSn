export interface TipoInit {
  id: number;
  nombre: string;
}

export class Tipo implements TipoInit {
  id: number;
  nombre: string;

  constructor(init: TipoInit) {
    this.id = init.id;
    this.nombre = init.nombre;
  }
}
