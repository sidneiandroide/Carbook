const SOURCES={
 vw:{name:'VW • documento de manutenção 04/2011, modelos 2012+',url:'https://pdfcoffee.com/fox-2010-manual-de-manutenao-042011-66-pdf-free.html'},
 ngk:{name:'NGK • perguntas frequentes',url:'https://automotivo.ngkntk.com.br/suporte-tecnico/perguntas-frequentes/?country=br&lang=pt'},
 fras:{name:'Fras-le • desgaste dos freios',url:'https://www.fras-le.com/pt/noticias/fras-le-apresenta-cuidados-necess%C3%A1rios-na-troca-de-pastilhas-de-freio/'},
 conti:{name:'Continental • idade dos pneus',url:'https://contipneus.zendesk.com/hc/pt-br/articles/360013465154-Qual-%C3%A9-o-prazo-de-validade-dos-pneus'},
 bosch:{name:'Bosch • filtro de cabine',url:'https://www.bosch-press.com.br/pressportal/br/pt/press-release-42881.html'},
 club:{name:'Novo Fox Clube • experiências de proprietários',url:'https://www.novofoxclube.com.br/forum/index.php?/topic/5924-revis%C3%B5es-manuten%C3%A7%C3%B5es/&page=28'}
};
const GUIDE=[
 {part:'Óleo do motor',cat:0,km:10000,months:6,source:'vw',note:'Referência documental para uso normal. Uso severo tem plano próprio. Confirmar especificação do óleo no manual.'},
 {part:'Filtro de óleo',cat:0,source:'vw',note:'Confirmar operação junto à troca de óleo. Configure o prazo indicado pelo seu mecânico/manual.'},
 {part:'Filtro de ar',cat:0,km:30000,months:18,source:'vw',note:'Referência para motor 1.6, uso normal. Poeira pode exigir antecipação.'},
 {part:'Filtro de combustível',cat:0,km:10000,months:6,source:'vw',note:'Referência Total Flex 2011 em diante, uso normal.'},
 {part:'Correia dentada',cat:1,km:120000,months:54,source:'vw',note:'Tabela para motor CCRA e modelos 2012 em diante. Validar aplicação e histórico antes de usar. Não espere o vencimento se houver dano ou contaminação.'},
 {part:'Tensor',cat:1,km:120000,months:54,source:'vw',note:'Referência documental do conjunto de distribuição CCRA 2012+. Confirmar aplicação.'},
 {part:'Correia de acessórios',cat:1,km:120000,months:54,source:'vw',note:'Referência para Poly-V elástica 2012+. Validar a correia instalada; não confundir com distribuição.'},
 {part:'Velas',cat:2,km:60000,months:36,source:'vw',note:'6º serviço na tabela de uso normal. Inspecionar antes conforme estado e uso; conferir tipo de vela.'},
 {part:'Cabos de vela',cat:2,km:60000,months:36,source:'ngk',note:'Recomendação geral NGK. Não representa um intervalo específico Volkswagen.'},
 {part:'Pastilhas',cat:3,source:'fras',note:'Troca por desgaste/avaliação, sem quilometragem fixa. Fras-le cita material de atrito de 2 mm ou menos; conferir limite específico da peça.'},
 {part:'Discos',cat:3,source:'fras',note:'Medir espessura e inspecionar danos. Troca conforme limite específico e diagnóstico, sem prazo fixo.'},
 {part:'Fluido de freio',cat:3,months:24,source:'vw',note:'Referência temporal: 2 anos. Usar especificação correta.'},
 {part:'Filtro de cabine',cat:8,km:30000,months:18,source:'vw',note:'Referência de uso normal. Inspeção/antecipação conforme poeira e condições de uso.'},
 {part:'Pneus',cat:6,source:'conti',note:'Avaliar sulcos, danos e desgaste. Continental recomenda avaliação após 5 anos e substituição acima de 10 anos de fabricação (DOT), inclusive estepe. Não conte idade a partir da compra.'},
 ...[['Bobina',2],['Bico injetor',2],['Aditivo',4],['Radiador',4],['Bomba de água',4],['Amortecedores',5],['Buchas',5],['Pivôs',5],['Bateria',7],['Alternador',7],['Embreagem',8],['Óleo da transmissão',8],['Palhetas',8]].map(([part,cat])=>({part,cat,note:'Sem intervalo específico confirmado nesta pesquisa. Avaliar condição e diagnóstico. Não trocar automaticamente apenas pela idade ou quilometragem.'}))
];
