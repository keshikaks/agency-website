// Hand-built vector miniatures. All demo records are fictional.
const rect=(x,y,w,h,c,r=0)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${c}"/>`;
const label=(x,y,t,size=12,c='#19191e',font='Sans')=>`<text x="${x}" y="${y}" font-family="${font}" font-size="${size}" fill="${c}">${t}</text>`;
const circle=(x,y,r,c)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`;
const repeat=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
const art=[
rect(0,0,320,225,'#ff8049')+
'<g transform="rotate(-9 160 112)">'+
repeat(3,i=>rect(60+i*9,29+i*11,187,134,['#612237','#ffcb5c','#fff8ea'][i],9))+
label(94,78,'Contacts',19,'#391938','Display')+circle(236,71,10,'#fa633d')+label(231,76,'+',16,'white')+
repeat(3,i=>'<g transform="translate(96 '+(100+i*30)+')">'+circle(10,0,11,['#ffbb31','#aba2ff','#ec8477'][i])+circle(10,-3,4,'#542646')+rect(3,2,14,6,'#542646',3)+label(31,4,['Anya Bose','Ishan Rao','Tara Sen'][i])+rect(110,-4,36,7,['#ffad87','#c1b4ff','#ffc838'][i],4)+'</g>')+'</g>',
rect(0,0,320,225,'#9684f7')+
'<g transform="rotate(7 160 112)">'+rect(56,39,224,158,'#392e81',9)+rect(49,30,224,158,'#211b42',9)+repeat(3,i=>circle(66+11*i,45,3,['#ff704c','#ffe064','#8cf2ce'][i]))+
label(67,78,'Inventory',22,'#ffffff','Display')+label(68,104,'Total stock',12,'#cabffc')+label(65,141,'1,284',26,'#fff')+
repeat(7,i=>rect(149+i*15,156-[30,44,36,63,49,81,72][i],11,[30,44,36,63,49,81,72][i],i===5?'#ffda45':'#baa6ff',3))+
rect(65,151,54,5,'#8cf2ce',2)+'</g>',
rect(0,0,320,225,'#7bc5f6')+
'<g transform="rotate(-6 160 112)">'+rect(42,40,250,162,'#124077',6)+rect(35,32,250,162,'#fffbeb',6)+label(46,52,'Sunday',15,'#0536b2','Display')+label(224,51,'Shop    Bag',9)+rect(43,61,234,125,'#1752d6')+
label(54,107,'Good',32,'#fff5cc','Display')+label(54,136,'things.',32,'#fff5cc','Display')+rect(55,151,62,19,'#fff',10)+label(65,164,'Shop now',9)+
'<g transform="translate(219 122)">'+repeat(12,i=>'<ellipse rx="13" ry="31" cy="-24" fill="#ffad18" transform="rotate('+i*30+')"/>')+circle(0,0,24,'#f96131')+'</g></g>',
rect(0,0,320,225,'#ffc6d4')+
'<g transform="rotate(12 160 112)">'+rect(98,13,148,196,'#951f44')+'</g><g transform="rotate(-9 160 112)">'+rect(78,15,159,196,'#ff4d37')+label(89,59,'Forma',43,'#ffeebe','Display')+repeat(8,i=>'<ellipse cx="155" cy="123" rx="65" ry="21" transform="rotate('+i*22.5+' 155 123)" fill="#4a1235"/>')+circle(155,123,19,'#ffc6d4')+label(88,202,'Design exhibition',10,'white')+label(203,202,'2026',10,'white')+'</g>'
];
function preview(i){
 return '<div class="plate"><div class="picture"><svg aria-hidden="true" viewBox="0 0 320 225">'+art[i]+'</svg></div><span>'+services[i].name+'</span></div>';
}
