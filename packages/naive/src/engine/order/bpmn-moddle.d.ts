// The part of bpmn-moddle that chart.ts uses. The package ships types of BPMN's own elements and none of its reader.
declare module "bpmn-moddle" {
  export class BpmnModdle {
    fromXML(_xml: string): Promise<unknown>;
  }
}
