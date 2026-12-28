const office = ["super_admin","editor"];
export const kinds: Record<string,{label:string;title:string;detail:string;roles:string[]}> = {
  member:{label:"Members",title:"Name",detail:"Class and contact",roles:office},
  attendance:{label:"Attendance",title:"Meeting or programme",detail:"Names of those present",roles:office},
  account:{label:"Accounts",title:"Item",detail:"Note",roles:["super_admin","treasurer"]},
  minutes:{label:"Minutes",title:"Meeting",detail:"Decisions",roles:office},
  suggestion:{label:"Suggestions",title:"From",detail:"Suggestion",roles:office},
  alumni:{label:"Alumni",title:"Name",detail:"Batch, phone, work",roles:office} };
