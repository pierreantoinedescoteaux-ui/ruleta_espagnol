// Authoring fixture only. No new public route, event handler or generator.
export const training={
  outing:[{es:'correr juntos',fr:'courir ensemble'},{es:'hacer series',fr:'faire du fractionné'}],
  spot:[{es:'en el parque',fr:'au parc'},{es:'frente al estadio',fr:'devant le stade'}],
  decisions:[{
    prompt:{es:'¿A qué ritmo vamos?',fr:'On court à quelle allure ?'},
    instruction:'Propose une allure.',
    options:[
      {es:'Vamos a paso suave.',fr:'Allons-y tranquillement.'},
      {es:'Quiero ir rápido.',fr:'Je veux aller vite.'},
    ],
    reactions:[
      {es:'Así podemos hablar.',fr:'Comme ça, on peut parler.'},
      {es:'Listo, pero primero calentamos.',fr:'D’accord, mais on s’échauffe d’abord.'},
    ],
  }],
};
