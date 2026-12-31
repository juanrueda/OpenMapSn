export interface EventInit {
  id: string;
  tipoId: number;
  subtipoSecuencial?: number;
  descripcion?: string;
  calle: string;
  altura?: number;
  entrecalle1?: string;
  entrecalle2?: string;
  fechaHora: Date;
}

export type EventoInput = Omit<EventInit, 'id'>;

export class Event implements EventInit {
  id: string;
  tipoId: number;
  subtipoSecuencial?: number;
  descripcion?: string;
  calle: string;
  altura?: number;
  entrecalle1?: string;
  entrecalle2?: string;
  fechaHora: Date;

  constructor(init: EventInit) {
    this.id = init.id;
    this.tipoId = init.tipoId;
    this.subtipoSecuencial = init.subtipoSecuencial;
    this.descripcion = init.descripcion;
    this.calle = init.calle;
    this.altura = init.altura;
    this.entrecalle1 = init.entrecalle1;
    this.entrecalle2 = init.entrecalle2;
    this.fechaHora = init.fechaHora;
  }
}
