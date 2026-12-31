export interface SubtipoInit {
  tipoId: number;
  secuencial: number;
  nombre: string;
}

export class Subtipo implements SubtipoInit {
  tipoId: number;
  secuencial: number;
  nombre: string;

  constructor(init: SubtipoInit) {
    this.tipoId = init.tipoId;
    this.secuencial = init.secuencial;
    this.nombre = init.nombre;
  }
}
