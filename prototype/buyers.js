
const BUYERS_DATABASE = [
    {
        name: "Maharaja Agrasen Hospital",
        address: "Padmanabhanagar, \n Bangalore",
        gst: "29AAATA3881B2ZX"
    },
    {
        name: "AH DIAGNOSTIC CENTRE",
        address: "#412,SHOP NO,13&14,\n Kosigehalli Mian Road, Ayyappa Nagar, \nBangalore-560036.",

    },
    {
        name: "Altius Sripada Hospitals LLP",
        address: "#511, 4th block, 1st stage,\n HBR Layout, \nBangalore-43",
        gst: "29ABVFA4513C1ZF"
    },
    {
        name: "Altius Hospitals Pvt.Ltd",
        address: "#6/63, 59th cross, 4th block,\n Rajajinagar, Opp MEI Polytechnic, \nBangalore-10",
        gst: "29AAICA9499C1Z5"
    },
    {
        name: "Apoorva Diagnostics",
        address: "#193/608, 60ft Main road, BEMl Layout, \n5th stage, R R nagar, \nBangalore-98",

    },
    {
        name: "Apoorva Super Speciality Medical centre",
        address: "#180, ground floor,\nJayanagar 4th T Block \nBangalore-41",

    },
    {
        name: "Arekere Lifecare Diagnostic & Multispeciality clinic ",
        address: "#45, Jai Hanuman Nagar,\nSai Baba Temple Road, Opp. Post office,\nArekere, \nBangalore-560076.",

    },
    {
        name: "Atreum Hospitals Pvt.  Ltd ",
        address: "# 916D 80ft.road,\n Ideal Homes Township, \n RajaRajeshwari Nagar, \nBangalore-98 ",
        gst: "29AAQCA0059G2ZI"
    },
    {
        name: "BMS Hospital Trust",
        address: "#618, opp.BMS Engineering College, \nBull Temple road, Basavanagudi, \nBengaluru-19 ",
        gst: "29AAATB9031C1Z1"
    },
    {
        name: "M/s Brains Pharma,",
        address: "#192,Ground Floor,T Mariyappa Road, \n Lalbagh Siddapura, JayaNagar 1st Block, \nBangalore-560011",
        gst: "29AAGCB6549N1ZY"
    },
    {
        name: "Brindhavvan  Areion Hospital Pvt Ltd",
        address: "#17,4th Main ,Chamrjpet,\n Bangalore-560018",
        gst: "29AAMCA1315K1ZL"
    },
    {
        name: "Celara Diagnostics Pvt Ltd ",
        address: "#24, south end road, \n Basavangudi, \n Bangalore-04",

    },
    {
        name: "Chord Road Hospital Pvt.Ltd",
        address: "#100/101, LIC Colony, Near Shankar Mutt, \n West of Chord road, Basaveshwar Nagar, \nBangalore-79",
        gst: "29AABCC6510D2Z1"
    },
    {
        name: "M/s. Cura Hospitals",
        address: "#18, Doddakallasandra Indl. Area, \n Kanakapura main road, Uttarahalli Hobli, \n Konankunte cross, \n Bangalore-62 ",
        gst: "29ABCFA3084B1ZS"
    },
    {
        name: "Cura Hospitals (A unit of Ambara)",
        address: "#1, Bethal St, HRBR Layout,  2nd block,\n Opp. East gate of Jal Vayu Vihar Kalyan Nagar, \n Kammanahalli, Bangalore-560043",
        gst: "29ABCFA3084B1ZS"
    },
    {
        name: "Deepasri Multispecialities Hospital",
        address: "#82&83, Surabhi Nagar,\n JP Nagar 8th Phase, Near BK Circle, \nJambhusavari Dinne Road, \n Bangalore-76 ",
        gst: "29AKFD7093A12C"
    },
    {
        name: "Digvish Hospital",
        address: "#51/3, 11th cross, BSK 1st stage 2nd block, \n Near Shankarnag Circle, Ashoknagar, \n Bangalore-50",

    },
    {
        name: "Dhee Hospitals (A unit of Dhee Health Pvt.Ltd)",
        address: "Narayana Nagar 1st block, \n Kanakpura Road,Doddakallsandra 1st stage, \n Bangalore-560062",

    },
    {
        name: "Evexia Diagnostics centre",
        address: "#80, Nandi rathna complex, \n BTM Layout 6th stage, \n Bangalore-76",

    },
    {
        name: "ExcelCare Health Alliance Pvt.Ltd",
        address: "#3/2, Excelcare Hospital \n 27th Cross, Banashankari 2nd stage, \n Bangalore-560070",
        gst: "29AAGCE9200M1ZB"
    },
    {
        name: "Sri Maruthi Pharma",
        address: "Kengeri \n Bangalore",
        gst: "29BNGPS0853R1Z3"
    },
    {
        name: "Indus Diagnostics And Imaging Pvt. Ltd",
        address: "#325, 8th main road, 7th cross, \n BTM 2nd Stage, BTM Layout, \n Bangalore-76",

    },
    {
        name: "WellNxt Diagnostics",
        address: "403,22nd cross Rd, Sector 2, \n Parangi Palya, BDA Layout, \n HSR Layout,Bengaluru-560102.",

    },
    {
        name: "Lifeline Medical System",
        address: "#2/A, 5th main, 5th cross,3rd block, \n Behind Ganesha temple, \n Nandhini Layout,  \n Bangalore-560096",
        gst: "29CCZPS1208K1ZT"
    },
    {
        name: "Magnus Diagnostic Centre",
        address: "No.81,80 Feet Road, New  Friends Colony, \n Koramangala 4th Block, Koamangala, \n Bangalore-560034. ",

    },
    {
        name: "Shree Mathru LifeCare Diagnostics Centre",
        address: "#1865/3, 1st H Main, D Block, \n 2nd stage, Rajajinagar, \n Bangalore-10",

    },
    {
        name: "Popular Care Surgicals",
        address: "Near Total gas, ground floor,#109, \n 7th main road,3rd block,Basaveshvara Nagar \n Bangalore-560079 \n DL No: KA-B42-163950/KA-B42-163951",
        gst: "29AAVFP2082L1ZF"
    },
    {
        name: "Sri Gavisiddeshwara hospital,",
        address: "Dr. Sharanu Deva Reddy \n Sri Gavisiddeshwara hospital, \n Opp. HDFC Bank, Kushtagi road, \n Sindhanur, Raichur Dist -584128 \n Ph. No: 9916125030 ",

    },
    {
        name: "Rakshitha Diagnostic Centre",
        address: "Near Jayaprakash Narayan Park, \n Pipeline road, Vijayanagar, \n Bangalore-560040",

    },
    {
        name: "Reha Diagnostic Laboratory (Scan)",
        address: "#15/A, Old Police station road, \n Next to Surabhi Hotel, Konanakunte \n Bangalore-62 ",

    },
    {
        name: "GL Marketing",
        address: "13/441 Balachandra Memorial Road \n Nochully post, Kuzhalmannam \n Palakkad, Kerala -678702 ",
        gst: "32AAWPL0948E1ZM"
    },
    {
        name: "SANJEE Diagnostics & HealthCare",
        address: "4th T Block Jayanagar \n Bangalore-560041 ",

    },
    {
        name: "Sanjeevini Medlife Hospitals India Pvt Ltd",
        address: "#760, 7th main, Last bus stop, \n Near Swimming pool, Mahalakshmi Layout, \n Bangalore-86",
        gst: "29AANCS6488A2ZU"
    },
    {
        name: "Sharavathi Medicals",
        address: "#1133/F, Service Road, \n RPC Layout, Vijayanagar II Stage, \n Bangalore",
        gst: "29AACCS0856K1Z1"
    },
    {
        name: "Shivashakti Multispecialty Hospital",
        address: "12/2B Nagadevanahalli, Kengeri Hobli, \n Bangalore-56",
        gst: "29BGHPS4093M1ZJ "
    },
    {
        name: "Shreya Hospital",
        address: "Kengeri Satellite Town, \n Bangalore-56 ",

    },
    {
        name: "Siddhi Diagnostics",
        address: "Girish Scan Centre \n #1/B, 1st floor,3rd stage, \n Basaveshwaranagar, \n Bangalore-560079 ",

    },
    {
        name: "SS Sparsh Hospital",
        address: "Ideal Homes Township, \n RR Nagar, Mysore road, \n Bangalore-560098",
        gst: "29AAICS6819E1Z1"
    },
    {
        name: "Shiva and Shiva Orthopaedic Hospital Pvt.Ltd",
        address: "24(P) and 28/1(P), Divyasree Avance, \n Hennur Road, Hennur Village, \n Bangalore-560043",
        gst: "29AAICS6819E1Z1"
    },
    {
        name: "NA-WIN Healthcare Pvt.Ltd",
        address: "1590, Nandi , 1st floor, 1st phase 5th stage,  \n Near SBI bank, BEML Layout,  \n Rajarajeshwari Nagar \n Bangalore-98",
        gst: "29AAHCN6682M1ZL"
    },
    {
        name: "Yogananda Multi-speciality Hospital",
        address: "#371,MK Puttalingaiah road, \n Padmanabhanagar \n Bangalore-560070",
        gst: "29AABFY3436F1Z3"
    },
    {
        name: "Diagnostic Point",
        address: "Konankunte cross,\n Bangalore",
    },
    {
        name: "M/s. Care Medicaids",
        address: "#38/A, Sriranganagara, 3rd cross, \n Near 100ft road, Banashankari 3rd stage,\n Bangalore-560085",
        gst: " 29AQZPV9003F1Z1"
    },
    {
        name: "Aura Diagnostics",
        address: "Opp to Avalhalli, BDA Park bus stop, \n Above HDFC Bank \n Girinagar \n Bangalore-560085",
        gst: "",
    },
    {
        name: "Surya Residency",
        address: "Uttarahalli main road\nBangalore-61",
        gst: ""
    },
    {
        name: "Apoorva Omega Diagnostics and Healthcare",
        address: "1st Floor Angada Building,\nKanakapura Road,\nThalagattapura,\nBengaluru-560062.",
        gst: ""
    },
    {
        name: "Kshema Multi-Speciality Hospital",
        address: "#3.52/1,24th main road,\nJ P Nagar,5th phase,\nBengaluru-78",
        gst: ""
    },
    {
        name: "Neighbourhood Hosp.Pharma (J.P Nagar)",
        address: "#9, Wilson Garden hbs, RBI Layout,\nKothanoor main, J.P Nagar 7th phase\nBangalore-78",
        gst: "29AADCN8686R1Z7"
    },
    {
        name: "New Marvell Healthcare and Diagnostic",
        address: "#21/1A,First floor,MS Plaza\nGottigere,Above Chroma Showroom\nBannerghatta Road,560076",
        gst: ""
    },
    {
        name: "Pathway Hospital",
        address: "#1280, survey number 30/2,\nUttarahalli-Kengari main road,\nChennasandra,\nBangalore-98",
        gst: "29AALCP6729P1ZD"
    },
    {
        name: "Raksha Hospital",
        address: "AGS Layout\nBengaluru.",
        gst: ""
    },
    {
        name: "Tattva Diagnostic Solutions",
        address: "#7, Muddinapalya main road,\nGroud D Layout, Annapurneshwari nagar,\nBangalore-560091",
        gst: "29ABFCS4562E2Z5"
    }
];


