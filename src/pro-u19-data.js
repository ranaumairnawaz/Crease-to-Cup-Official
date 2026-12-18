


































(function(root){
'use strict';
var TC=root.TC=root.TC||{};

var SQUADS={
NAM:[
['Ewald Botha','batter',0,'medium','R','R',1,3,18],
['Eduard Noabeb','batter',0,'fast','R','R',0,3,18],
['Manfred Winkler','batter',0,'fast','R','R',0,3,17],
['Jan Muller','allrounder_pace',0,'medium','R','R',0,3,17],
['Matthias Krause','allrounder_pace',0,'medium','R','L',0,3,16],
['Izak Burger','allrounder_pace',0,'fast','R','L',0,3,17],
['Andreas Khoeseb','batter',1,'','R','R',0,3,17],
['Jochen Schwarz','batter',1,'','R','R',0,3,17],
['Francois Mouton','batter',1,'','R','R',0,3,17],
['Elia Shilunga','allrounder_pace',0,'fast','R','R',0,3,16],
['Johannes Gertze','pace',0,'medium','L','R',0,3,17],
['Tobias Neumann','pace',0,'medium','R','R',0,3,17],
['Jandre Lottering','spin',0,'offspin','R','L',0,3,16],
['Detlef Hahn','pace',0,'fast','R','R',0,3,16],
['Kaembo Kandjii','batter',0,'medium','R','R',0,3,18]
],
RSA:[
['Barend Ferreira','batter',1,'','R','R',1,3,18],
['Carel Cilliers','pace',0,'medium','L','L',0,4,17],
['Duarte Rodrigues','batter',0,'offspin','L','R',0,3,18],
['Hlayisani Hlungwani','pace',0,'medium','R','R',0,3,17],
['Ruben Oberholzer','allrounder_pace',0,'medium','R','R',0,3,18],
['Dawid Breytenbach','allrounder_spin',0,'offspin','R','L',0,3,18],
['Wessel de Jager','pace',0,'medium','L','L',0,3,17],
['Kallie Badenhorst','batter',0,'offspin','R','R',0,3,17],
['Seabelo Molefe','pace',0,'medium','L','R',0,3,18],
['Bhekani Ntuli','batter',0,'offspin','R','R',0,3,18],
['Gys van Vuuren','batter',0,'fast','R','R',0,3,16],
['Siphamandla Sibiya','batter',1,'','R','R',0,3,16],
['Shaun Davids','allrounder_spin',0,'offspin','L','L',0,5,18],
['Kwanele Zondi','pace',0,'fast','R','R',0,3,18],
['Fadiel Isaacs','batter',0,'offspin','R','R',0,4,18]
],
ENG:[
['Henry Eckersley','batter',1,'','R','R',1,5,18],
['Carwyn Cadwallader','spin',0,'offspin','R','R',0,3,17],
['Stanley Honeysett','allrounder_spin',0,'offspin','R','L',0,4,17],
['Freddie Kenworthy','batter',0,'legspin','R','R',0,3,17],
['Ernest Yeats','batter',0,'legspin','R','R',0,3,17],
['Wilf Robshaw','batter',0,'fast','R','R',0,5,18],
['Jasper Hoskins','spin',0,'offspin','R','L',0,3,18],
['Archie Goodall','pace',0,'fast','R','R',0,3,18],
['Rupert Jessup','pace',0,'fast','R','R',0,3,17],
['Herbert Haigh','pace',0,'medium','R','R',0,3,18],
['Roderick Metcalfe','pace',0,'fast','R','R',0,5,18],
['Piers Crabtree','batter',1,'','R','R',0,5,18],
['Hywel Wynne','allrounder_pace',0,'fast','L','L',0,4,18],
['Gerald Lumley','batter',0,'medium','L','R',0,3,18],
['Ieuan Llewellyn','allrounder_pace',0,'medium','R','R',0,4,18]
],
IND:[
['Shrikant Paranjpe','batter',0,'offspin','R','R',1,4,18],
['Bhushan Bendre','batter',0,'offspin','L','L',0,5,18],
['Varun Sutaria','batter',0,'legspin','R','R',0,3,17],
['Febin Chacko','allrounder_spin',0,'offspin','R','R',0,4,18],
['Viral Pathak','allrounder_spin',0,'offspin','R','R',0,5,18],
['Gaurav Rathi','allrounder_spin',0,'offspin','L','L',0,4,18],
['Jagadish Hebbar','allrounder_spin',0,'legspin','R','R',0,3,18],
['Dhaval Randhawa','allrounder_spin',0,'offspin','L','R',0,4,18],
['Tom Kallarackal','batter',1,'','L','R',0,4,17],
['Manas Majumdar','batter',1,'','L','R',0,3,17],
['Hari Rangarajan','pace',0,'medium','R','R',0,3,18],
['Pranav Makwana','pace',0,'medium','R','R',0,5,18],
['Omkar Barve','pace',0,'fast','L','L',0,3,17],
['Narayanan Chandran','pace',0,'medium','L','R',0,4,17],
['Sahil Ghai','pace',0,'fast','R','R',0,3,16]
],
AUS:[
['Noah Falconer','batter',0,'offspin','L','R',1,5,18],
['Max Frawley','pace',0,'medium','R','R',0,3,17],
['Cody Garrard','allrounder_spin',0,'legspin','R','R',0,3,18],
['Michael Bianchi','batter',1,'','R','R',0,3,16],
['Christos Vlahos','allrounder_pace',0,'medium','R','R',0,3,17],
['Nassim Abboud','batter',0,'medium','R','R',0,4,18],
['Ming Wong','spin',0,'offspin','R','L',0,3,17],
['Brodie Dowling','allrounder_pace',0,'fast','R','R',0,3,18],
['Tyler Hawthorne','pace',0,'fast','R','R',0,5,18],
['Lincoln Brownlow','batter',1,'','R','R',0,3,18],
['Vito Galli','allrounder_pace',0,'medium','L','R',0,4,18],
['Stavros Kyriakou','pace',0,'medium','L','R',0,4,17],
['Riley Rowley','batter',0,'fast','R','R',0,4,18],
['Nick Papadopoulos','pace',0,'medium','R','R',0,3,17],
['Kurt Yeoman','allrounder_spin',0,'offspin','R','L',0,3,16]
],
NZL:[
['Blair Birch','batter',0,'offspin','R','R',1,3,18],
['Dylan Whiteley','batter',1,'','R','R',0,3,18],
['Kieran Morrissey','batter',0,'offspin','R','R',0,3,17],
['Xavier Callaghan','allrounder_pace',0,'medium','R','R',0,3,18],
['Toby Treloar','pace',0,'fast','R','R',0,3,18],
['Archer Pockley','batter',0,'medium','R','R',0,3,17],
['Sam Ashby','batter',1,'','R','R',0,3,18],
['Hemi Manihera','batter',0,'medium','R','R',0,3,17],
['Jai Vickers','allrounder_pace',0,'medium','R','R',0,4,17],
['Anaru Tamihana','allrounder_spin',0,'offspin','R','R',0,3,16],
['Lachie Wigley','allrounder_pace',0,'fast','R','L',0,3,16],
['Cody Venables','allrounder_pace',0,'medium','R','R',0,3,18],
['Aiden Sexton','spin',0,'offspin','R','R',0,3,17],
['Shane Duffield','pace',0,'medium','R','R',0,3,17],
['Kurt Dunstan','batter',0,'medium','R','R',0,3,18]
],
PAK:[
['Rayaan Ghauri','batter',0,'medium','R','R',1,3,18],
['Imad Sahi','allrounder_spin',0,'legspin','L','R',0,4,18],
['Sahir Satti','pace',0,'fast','R','R',0,5,18],
['Maaz Hayat','allrounder_spin',0,'legspin','L','R',0,3,17],
['Mahir Mahesar','batter',0,'offspin','L','R',0,3,16],
['Waqas Valika','pace',0,'fast','R','R',0,5,18],
['Hasan Magsi','spin',0,'offspin','R','R',0,3,18],
['Masood Niazi','batter',1,'','R','R',0,3,18],
['Rohan Sandhu','allrounder_pace',0,'medium','R','R',0,3,17],
['Junaid Marri','spin',0,'legspin','L','L',0,4,18],
['Nadir Bhutta','pace',0,'medium','L','L',0,3,18],
['Shahzaib Notezai','spin',0,'offspin','L','L',0,3,18],
['Tauqeer Rana','batter',0,'legspin','R','R',0,4,17],
['Zakir Warraich','pace',0,'fast','R','R',0,3,17],
['Imtiaz Effendi','allrounder_spin',0,'offspin','R','R',0,2,17]
],
SRI:[
['Anuradha Gamlath','batter',0,'legspin','R','R',1,4,18],
['Nuwan Obeyesekere','allrounder_spin',0,'offspin','R','R',0,3,18],
['Thilina Kapuwatte','spin',0,'legspin','R','R',0,4,18],
['Vihanga Dahanayake','allrounder_spin',0,'offspin','L','L',0,5,18],
['Sahas Wijemanne','allrounder_spin',0,'offspin','L','L',0,3,17],
['Pubudu Dodangoda','batter',1,'','R','R',0,3,17],
['Avishka Boteju','batter',0,'fast','R','R',0,4,17],
['Harsha Ekanayake','pace',0,'fast','R','R',0,3,17],
['Kalana Mudalige','batter',1,'','R','R',0,3,18],
['Dulip Wanigasekara','pace',0,'fast','R','R',0,3,18],
['Dinuka Amaratunga','pace',0,'medium','R','R',0,3,18],
['Mayooran Thilakaratne','batter',0,'medium','R','R',0,3,18],
['Dushmantha Jayasundara','spin',0,'offspin','R','R',0,3,18],
['Tissa Lokubandara','allrounder_pace',0,'fast','R','R',0,3,18],
['Tharindu Kalubowila','batter',0,'medium','L','R',0,3,17]
],
WIN:[
['Anand Doodnauth','allrounder_spin',0,'offspin','R','R',1,3,18],
['Rivaldo Dacres','batter',1,'','R','R',0,4,18],
['Colin Odle','batter',1,'','L','R',0,3,17],
['Glenroy Beckles','allrounder_pace',0,'medium','R','R',0,4,17],
['Kerwin Edey','batter',0,'offspin','L','L',0,4,18],
['Hayden Kirnon','batter',1,'','R','R',0,3,17],
['Leon Grizzle','pace',0,'medium','R','R',0,3,18],
['Marcellus Pottinger','spin',0,'legspin','L','L',0,5,18],
['Winston Prescod','spin',0,'legspin','R','R',0,4,17],
['Javon Cumberland','allrounder_pace',0,'fast','R','R',0,3,17],
['Nathaniel Stennett','spin',0,'offspin','R','L',0,3,16],
['Kamal Sukhdeo','pace',0,'fast','L','L',0,3,18],
['Kirk Bowman','allrounder_pace',0,'fast','L','R',0,3,18],
['Orlanzo Bogle','batter',0,'offspin','R','R',0,3,17],
['Elton Wint','batter',0,'fast','R','R',0,3,18]
],
BAN:[
['Rubel Arefin','allrounder_spin',0,'offspin','L','R',1,4,18],
['Nirmal Saha','batter',0,'offspin','R','R',0,3,18],
['Ovi Patwary','allrounder_spin',0,'offspin','L','L',0,3,16],
['Masud Faraji','spin',0,'offspin','R','R',0,3,16],
['Tariq Alam','allrounder_pace',0,'medium','R','R',0,3,17],
['Jubair Chowdhury','allrounder_pace',0,'medium','R','R',0,3,17],
['Firoz Sarkar','spin',0,'legspin','R','R',0,3,18],
['Nafis Pramanik','batter',1,'','L','R',0,3,17],
['Fahim Tikadar','batter',1,'','R','R',0,3,18],
['Kawsar Paikar','allrounder_spin',0,'offspin','R','R',0,3,18],
['Pritom Mohanta','batter',0,'offspin','L','R',0,3,18],
['Nazmul Dafadar','pace',0,'medium','R','R',0,3,16],
['Dipankar Mandal','pace',0,'medium','R','R',0,5,18],
['Labib Akhand','batter',0,'offspin','L','L',0,3,17],
['Ishmam Anam','pace',0,'medium','R','R',0,4,18]
],
AFG:[
['Abed Arghandabi','batter',1,'','R','R',1,3,18],
['Zabi Firozkohi','batter',1,'','R','R',0,3,18],
['Emal Babrakzai','batter',0,'medium','R','R',0,4,18],
['Faridun Panizai','batter',0,'medium','R','R',0,5,18],
['Khaled Asadi','allrounder_spin',0,'offspin','R','R',0,3,16],
['Obaid Helmandi','batter',0,'medium','R','R',0,3,17],
['Elham Tokhay','spin',0,'legspin','R','R',0,3,17],
['Jawad Yarzada','pace',0,'medium','R','R',0,3,17],
['Zakir Baryalai','allrounder_pace',0,'fast','R','R',0,5,18],
['Munir Rostami','pace',0,'medium','R','R',0,3,18],
['Spingul Bakhtari','pace',0,'medium','R','R',0,3,17],
['Sherzad Kharokhel','spin',0,'offspin','R','R',0,3,17],
['Kamal Shilmani','spin',0,'offspin','L','L',0,3,18],
['Dost Wahdatyar','spin',0,'offspin','R','L',0,3,17],
['Jawid Babakarkhel','allrounder_spin',0,'legspin','R','R',0,3,18]
],
IRE:[
['Seamus Cassidy','pace',0,'medium','R','R',1,4,18],
['Oisin Quinlan','pace',0,'medium','R','R',0,4,18],
['Emmet Brady','spin',0,'offspin','R','L',0,3,17],
['Kieran Daly','allrounder_pace',0,'medium','L','R',0,3,18],
['Enda Connolly','batter',1,'','R','R',0,3,16],
['Ruairi Kehoe','allrounder_pace',0,'medium','R','R',0,3,17],
['Daithi Costello','pace',0,'medium','R','R',0,3,17],
['Aodhan Noonan','pace',0,'medium','R','L',0,3,17],
['Fiachra Dooley','allrounder_pace',0,'medium','R','R',0,4,18],
['Pearse Regan','allrounder_spin',0,'offspin','R','R',0,3,18],
['Barra Dolan','allrounder_pace',0,'medium','R','R',0,3,18],
['Senan Fallon','batter',0,'medium','L','R',0,4,18],
['Ultan Coughlan','batter',1,'','R','R',0,3,17],
['Fionn Cleary','batter',0,'legspin','L','R',0,3,16],
['Turlough Sheehan','batter',1,'','R','R',0,3,17]
],
ZIM:[
['Stuart Mackie','allrounder_pace',0,'medium','R','R',1,4,18],
['Graeme Ross','batter',0,'legspin','R','R',0,3,17],
['Farai Matsika','allrounder_spin',0,'offspin','R','R',0,3,16],
['Tendai Matemba','allrounder_pace',0,'medium','R','R',0,3,17],
['Tichafa Goredema','pace',0,'medium','L','L',0,3,17],
['Itai Rusike','batter',0,'offspin','R','R',0,3,17],
['Khumbulani Msipa','batter',0,'fast','L','R',0,3,18],
['Mduduzi Tshuma','pace',0,'medium','R','L',0,3,18],
['Tapfumanei Madzima','pace',0,'medium','R','R',0,3,18],
['Tapiwa Mawere','pace',0,'medium','R','R',0,3,18],
['Prosper Rusere','batter',1,'','R','R',0,3,17],
['Promise Mandaza','batter',1,'','R','R',0,3,17],
['Gareth Reid','allrounder_pace',0,'medium','R','R',0,3,18],
['Gregory Haig','allrounder_spin',0,'legspin','L','R',0,3,17],
['Kurai Mutandwa','allrounder_spin',0,'offspin','L','L',0,3,18]
],
NED:[
['Rogier Huizinga','allrounder_spin',0,'legspin','L','R',1,5,18],
['Mark Mol','allrounder_pace',0,'fast','L','L',0,5,18],
['Xander Kroon','pace',0,'medium','R','R',0,3,17],
['Jannes Bijl','pace',0,'medium','R','R',0,4,17],
['Mink Postma','batter',0,'medium','R','R',0,3,16],
['Egbert Kramer','batter',1,'','R','R',0,3,18],
['Michiel Witteveen','spin',0,'offspin','R','R',0,3,17],
['Ruud van Dam','pace',0,'medium','R','R',0,3,17],
['Jelmer Verhagen','batter',0,'medium','R','R',0,3,16],
['Thijs Spaans','allrounder_spin',0,'offspin','R','R',0,3,18],
['Maurits de Leeuw','allrounder_pace',0,'medium','R','R',0,3,17],
['Arend van Dijk','pace',0,'medium','R','R',0,3,17],
['Ferdinand Geerts','allrounder_pace',0,'fast','R','R',0,4,18],
['Dries Fokkema','allrounder_pace',0,'medium','R','R',0,3,17]
],
SCO:[
['Niall Moffat','batter',1,'','R','R',1,3,18],
['Kenneth Robertson','batter',1,'','R','R',0,3,18],
['Scott McLaren','pace',0,'medium','R','R',0,3,18],
['Rory Drummond','batter',0,'medium','R','R',0,3,18],
['Lachlan Elphinstone','batter',0,'medium','R','R',0,3,17],
['Fraser Napier','allrounder_spin',0,'legspin','R','R',0,3,17],
['Euan Baird','allrounder_pace',0,'fast','R','R',0,3,16],
['Theo Penrose','batter',0,'legspin','R','R',0,3,17],
['Archibald Lindsay','pace',0,'medium','R','R',0,3,18],
['Ross Learmonth','batter',1,'','R','R',0,3,17],
['Tam Rennie','allrounder_spin',0,'offspin','R','R',0,3,18],
['Innes Gilmour','allrounder_spin',0,'offspin','L','R',0,3,18],
['Kieran Penhaligon','batter',0,'medium','R','R',0,3,18],
['Gavin Sinclair','pace',0,'medium','R','R',0,2,18],
['Percy Birtwistle','pace',0,'medium','R','R',0,3,18]
],
USA:[
['Deepak Majmudar','batter',0,'offspin','R','R',1,3,18],
['Tanay Lalani','pace',0,'fast','R','R',0,4,18],
['Ramon Salazar','batter',1,'','R','R',0,3,17],
['Joaquin Medina','spin',0,'legspin','R','R',0,3,18],
['Dakota Nowicki','allrounder_spin',0,'offspin','R','R',0,3,16],
['Raul Alvarado','allrounder_pace',0,'medium','R','R',0,3,17],
['Ishaan Kamdar','allrounder_pace',0,'medium','R','R',0,4,18],
['Ankur Hirani','allrounder_spin',0,'offspin','L','L',0,3,16],
['Sameer Karia','batter',0,'medium','R','R',0,3,17],
['Dev Kapadia','batter',1,'','R','R',0,3,16],
['Karan Vasani','pace',0,'fast','R','R',0,3,16],
['Ronak Sachdev','pace',0,'medium','L','L',0,3,18],
['Zayd Jafri','allrounder_pace',0,'medium','R','L',0,3,17],
['Aditya Vyas','batter',0,'fast','R','R',0,4,17],
['Max Weiss','pace',0,'fast','R','R',0,3,17]
],
NEP:[
['Manav Awasthi','batter',0,'medium','R','R',1,3,18],
['Ekansh Rastogi','batter',0,'legspin','R','R',0,3,17],
['Neeraj Mathur','batter',1,'','R','R',0,3,16],
['Anirudh Razdan','batter',0,'medium','L','R',0,3,17],
['Kabir Bisht','allrounder_spin',0,'offspin','R','R',0,4,18],
['Varun Pathak','allrounder_spin',0,'offspin','L','L',0,3,18],
['Vihaan Kashyap','allrounder_pace',0,'medium','R','R',0,3,18],
['Harsh Nigam','pace',0,'fast','R','R',0,4,18],
['Aditya Thakur','pace',0,'medium','R','R',0,3,17],
['Lalit Bhandari','pace',0,'fast','L','L',0,3,18],
['Jeevan Bajpai','spin',0,'legspin','R','R',0,4,18],
['Shlok Pande','spin',0,'offspin','R','L',0,3,17],
['Divyansh Agarwal','batter',0,'offspin','R','R',0,3,18],
['Yogesh Bhardwaj','batter',1,'','R','R',0,2,18],
['Keshav Rawat','allrounder_pace',0,'fast','R','R',0,3,17]
],
CAN:[
['Manish Kamdar','batter',0,'offspin','R','R',0,3,18],
['Nakul Parekh','batter',1,'','L','R',1,3,18],
['Kyle Wozniak','batter',0,'medium','R','R',0,3,16],
['Hunter Kaminski','batter',0,'medium','R','R',0,3,16],
['Malik Hairston','allrounder_pace',0,'fast','R','R',0,4,18],
['Nikhil Kapadia','allrounder_spin',0,'offspin','R','R',0,3,17],
['Omar Zayed','allrounder_spin',0,'offspin','L','L',0,3,18],
['Yusuf Durrani','pace',0,'fast','R','R',0,4,18],
['Raj Mehrotra','pace',0,'fast','L','L',0,3,16],
['Ishaan Ganatra','pace',0,'medium','R','R',0,3,18],
['Milan Vasani','spin',0,'legspin','R','R',0,3,18],
['Adil Chaudhry','batter',0,'medium','L','R',0,3,18],
['Nihal Hashemi','batter',1,'','R','R',0,2,16],
['Ravi Jhaveri','allrounder_pace',0,'medium','R','R',0,3,16],
['Gautam Shah','spin',0,'offspin','L','L',0,3,17]
],
UAE:[
['Rehan Jadoon','batter',0,'legspin','R','R',1,4,18],
['Rizwan Tahirkheli','batter',0,'medium','L','R',0,3,16],
['Jahanzeb Mughal','batter',1,'','R','R',0,3,16],
['Owais Farooqui','batter',0,'offspin','R','R',0,3,18],
['Nazir Khar','allrounder_spin',0,'offspin','R','R',0,3,18],
['Qadeer Khokhar','allrounder_pace',0,'fast','R','R',0,3,18],
['Sharjeel Sangi','allrounder_spin',0,'offspin','L','L',0,3,18],
['Hammad Memon','pace',0,'fast','L','L',0,4,18],
['Humayl Thind','pace',0,'fast','R','R',0,3,17],
['Sheharyar Halepoto','pace',0,'medium','R','R',0,3,18],
['Ibad Abbasi','spin',0,'legspin','R','R',0,3,16],
['Kaleem Satti','spin',0,'offspin','L','L',0,3,17],
['Burhan Dar','batter',0,'medium','R','R',0,3,17],
['Irshad Pasha','batter',1,'','R','R',0,2,17],
['Sufyan Arbab','allrounder_pace',0,'medium','R','R',0,3,18]
],
OMA:[
['Ranjit Chawla','batter',0,'medium','R','R',0,3,17],
['Devdutt Pandit','batter',0,'offspin','R','R',0,3,17],
['Nitin Chaturvedi','batter',1,'','R','R',0,3,18],
['Balaji Seshadri','allrounder_spin',0,'offspin','L','L',1,4,18],
['Hrishi Bedekar','allrounder_spin',0,'offspin','R','R',0,3,16],
['Urvish Trivedi','allrounder_pace',0,'medium','R','R',0,3,16],
['Jatin Makwana','batter',0,'medium','L','R',0,3,17],
['Soham Deshpande','pace',0,'fast','R','R',0,3,17],
['Bhavesh Chokshi','pace',0,'fast','L','L',0,4,18],
['Amogh Marathe','pace',0,'medium','R','R',0,3,18],
['Gaurav Bhalla','spin',0,'legspin','R','R',0,3,17],
['Aarav Razdan','spin',0,'offspin','L','L',0,3,17],
['Nikhil Zaveri','batter',0,'medium','R','R',0,3,18],
['Dipesh Kansara','batter',1,'','R','R',0,2,18],
['Girish Vaidya','allrounder_pace',0,'fast','R','R',0,3,16]
],
ITA:[
['Donato Urso','batter',0,'medium','R','R',1,4,18],
['Ottavio Borghi','batter',0,'offspin','R','R',0,3,18],
['Mariano Bernardi','batter',1,'','R','R',0,3,18],
['Bruno Masala','allrounder_spin',0,'offspin','L','L',0,4,17],
['Ignazio Bianchi','allrounder_spin',0,'offspin','R','R',0,3,16],
['Renato Ricci','allrounder_pace',0,'medium','R','R',0,3,17],
['Leandro Massa','batter',0,'medium','L','R',0,3,17],
['Toni Martelli','pace',0,'fast','R','R',0,4,18],
['Leopoldo Fontana','pace',0,'fast','R','R',0,3,18],
['Gianmarco Mazzoni','pace',0,'medium','R','R',0,3,18],
['Osvaldo Martinelli','spin',0,'legspin','R','R',0,3,18],
['Fiorenzo Carbone','spin',0,'offspin','R','R',0,3,17],
['Gino Gallina','batter',0,'medium','R','R',0,3,18],
['Ruggero Pace','batter',1,'','R','R',0,2,17],
['Dante Di Giacomo','allrounder_pace',0,'fast','R','R',0,3,17]
],
PNG:[
['Saun Avosa','batter',0,'medium','R','R',0,3,17],
['Paska Lavu','batter',0,'offspin','R','R',0,3,17],
['Rova Lahui','batter',1,'','R','R',0,3,18],
['Vai Gedare','allrounder_spin',0,'offspin','L','L',0,3,16],
['Gary Tegi','allrounder_spin',0,'offspin','R','R',0,3,18],
['Nigel Ovia','allrounder_pace',0,'medium','R','R',1,4,18],
['Vincent Iou','batter',0,'medium','L','R',0,3,17],
['Chris Kerenga','pace',0,'fast','R','R',0,3,18],
['Kenneth Gari','pace',0,'fast','L','L',0,4,17],
['Muri Kave','pace',0,'medium','R','R',0,3,17],
['Baure Moi','spin',0,'offspin','L','L',0,3,18],
['Edward Mano','spin',0,'legspin','R','R',0,3,18],
['Raymond Kaiulo','batter',0,'medium','R','R',0,3,18],
['Philip Mabi','batter',1,'','R','R',0,2,17],
['Peter Dauma','allrounder_pace',0,'fast','R','R',0,3,17]
]
};


var FINISH=['IND','ENG','AUS','AFG','SRI','PAK','WIN','BAN','NZL','RSA','IRE','ZIM','USA','SCO','NAM','NED','NEP','UAE','CAN','OMA','PNG','ITA'];
var REGION={NAM:'africa',RSA:'africa',ZIM:'africa',ENG:'europe',IRE:'europe',NED:'europe',SCO:'europe',
WIN:'americas',USA:'americas',IND:'asia',PAK:'asia',SRI:'asia',BAN:'asia',AFG:'asia',AUS:'eap',NZL:'eap',
NEP:'asia',UAE:'asia',OMA:'asia',CAN:'americas',ITA:'europe',PNG:'eap'};
var REGION_NAME={africa:'Africa',europe:'Europe',americas:'the Americas',asia:'Asia',eap:'East Asia-Pacific'};





var COMM={ENG:['eng','eng','eng','eng','eng','wel'],IRE:['iri'],SCO:['sco','sco','sco','sco','eng'],
NAM:['afr','afr','afr','ger','ger','ger','owa','owa','her','nam'],ZIM:['sho','sho','sho','sho','sho','nde','nde','wht','wht'],
BAN:['mus','mus','mus','mus','mus','mus','mus','mus','hin'],SRI:['sin','sin','sin','sin','sin','sin','sin','sin','tam'],
WIN:['afro','afro','afro','afro','indo'],USA:['sas','sas','sas','sas','sas','sas','mus','anglo','his'],
AUS:['anglo','anglo','anglo','anglo','anglo','anglo','ita','gre','arb','chi'],NZL:['anglo','anglo','anglo','anglo','anglo','anglo','mao','mao','sam','ton'],


NEP:['north'],CAN:['sas','sas','sas','sas','sas','mus','afm','anglo'],OMA:['guj','guj','mar','south','north','pun']};

var NOT_FIRST=['rumbidzai','ndapewa','tariro','chipo','rutendo','ruvimbo','vimbai','nyasha','saima','ndeshi','ndeulita'];

var SKIN={afr:{fair:3,tan:2,porcelain:1},ger:{porcelain:2,fair:3,tan:1},eng:{porcelain:2,fair:3,tan:1},wel:{porcelain:2,fair:3},
sco:{porcelain:3,fair:3},iri:{porcelain:3,fair:3},wht:{porcelain:1,fair:3,tan:1},anglo:{porcelain:1,fair:3,tan:2},
ita:{fair:1,tan:2,olive:2},gre:{fair:1,tan:2,olive:2},arb:{tan:2,olive:2},chi:{fair:2,tan:2},jpn:{fair:2,tan:2},
viet:{tan:2,olive:1},his:{tan:2,olive:2,brown:1},mao:{tan:1,olive:2,brown:2},sam:{olive:1,brown:3},ton:{olive:1,brown:3},
owa:{deep:4,brown:1},her:{deep:4,brown:1},nam:{deep:2,brown:2},kav:{deep:4,brown:1},sho:{deep:4,brown:1},nde:{deep:4,brown:1},
ngu:{deep:4,brown:1},sot:{deep:4,brown:1},afro:{deep:4,brown:2},yor:{deep:4},igb:{deep:4},akan:{deep:4},wafr:{deep:4},
eth:{brown:3,deep:1},afm:{deep:3,brown:2},cape:{tan:1,olive:2,brown:2},por:{fair:2,tan:2,olive:1},
ind:{olive:2,brown:3,tan:1},indo:{olive:1,brown:3},sas:{olive:2,brown:3,tan:1},mus:{olive:2,brown:2,tan:2},
tam:{brown:3,deep:1},sin:{brown:3,olive:1},bur:{fair:1,tan:2,olive:1},hin:{olive:2,brown:3},chr:{olive:2,brown:2}};
var STRENGTH={};
(function(){
var PD=TC.ProData;
FINISH.forEach(function(c,i){
var n=PD&&PD.nation?PD.nation(c):null,fin=0.95-i*0.035;
STRENGTH[c]=Math.round(((n?n.strength:0.6)+fin)/2*100)/100;
});
})();

TC.ProU19Data={
SOURCE:'the real squads at the 2026 men\u2019s Under-19 World Cup (Namibia: 2024; the Netherlands: the 2025 Europe qualifier)',
SQUADS:SQUADS,FINISH:FINISH,REGION:REGION,REGION_NAME:REGION_NAME,STRENGTH:STRENGTH,COMM:COMM,SKIN:SKIN,NOT_FIRST:NOT_FIRST
};
})(typeof window!=='undefined'?window:globalThis);
