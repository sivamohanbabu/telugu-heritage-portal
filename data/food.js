// Complete Regional Telugu Food & Culinary Heritage
const FOOD_DATA = [
  {
    id: "hyderabadi-biryani",
    name: "Hyderabadi Dum Biryani",
    teluguName: "హైదరాబాదీ దమ్ బిర్యానీ",
    region: "Telangana",
    category: "Signature Main",
    image: "assets/images/food-hyderabadi-biryani.jpg",
    description: "World-renowned aromatic rice dish slow-cooked ('dum') in sealed pots with saffron, fried onions, mint, yogurt, and royal Deccan spices—a proud culinary jewel born in the Asaf Jahi kitchens of Hyderabad.",
    tags: ["Royal Deccan", "Saffron", "Dum Cooked"]
  },
  {
    id: "pesarattu",
    name: "Pesarattu & Ginger Chutney",
    teluguName: "పెసరట్టు & అల్లం పచ్చడి",
    region: "Coastal Andhra",
    category: "Breakfast",
    image: "assets/images/food-pesarattu.jpg",
    description: "Crisp savory green moong-dal crepe topped with onions, green chilies, and cumin—classically folded over fluffy upma ('MLA Pesarattu') and served with tangy fiery Allam Pachadi.",
    tags: ["Healthy Breakfast", "Green Gram", "Allam Pachadi"]
  },
  {
    id: "pulihora",
    name: "Chintapandu Pulihora",
    teluguName: "చింతపండు పులిహోర",
    region: "All Regions",
    category: "Festive Classic",
    image: "assets/images/food-pulihora.jpg",
    description: "No Telugu festival or temple celebration is complete without bright turmeric-yellow tamarind rice tempered with roasted peanuts, curry leaves, red chilies, mustard seeds, and hing.",
    tags: ["Temple Prasadam", "Festive", "Tangy"]
  },
  {
    id: "gongura",
    name: "Gongura Pachadi",
    teluguName: "గోంగూర పచ్చడి",
    region: "Coastal Andhra",
    category: "Iconic Chutney",
    image: "assets/images/food-gongura.jpg",
    description: "Affectionately hailed as 'Andhra Mata', sour red sorrel leaves are sautéed with red chilies, garlic, and roasted fenugreek—paired effortlessly with steaming hot rice and golden ghee.",
    tags: ["Sorrel Leaves", "Spicy & Tangy", "Ghee Rice"]
  },
  {
    id: "ragi-sangati",
    name: "Ragi Sangati",
    teluguName: "రాగి సంగటి",
    region: "Rayalaseema",
    category: "Regional Staple",
    image: "assets/images/food-ragi-sangati.jpg",
    description: "Nourishing, comforting finger-millet and rice orbs traditionally served warm across Rayalaseema with rich spiced Natu Kodi Pulusu (country gravy) or savory pappu and peanut chutney.",
    tags: ["Nutritious Millet", "Rayalaseema Soul Food", "Traditional"]
  },
  {
    id: "pootharekulu",
    name: "Atreyapuram Pootharekulu",
    teluguName: "ఆత్రేయపురం పూతరేకులు",
    region: "Coastal Andhra",
    category: "GI Sweet",
    image: "assets/images/food-pootharekulu.jpg",
    description: "Delicate 'paper sweets' handcrafted in the Godavari village of Atreyapuram from wafer-thin rice-starch sheets layered with pure cow ghee, palm jaggery (bellam), sugar, and crushed dry fruits.",
    tags: ["GI Tagged Sweet", "East Godavari", "Rice-Paper"]
  },
  {
    id: "bobbatlu",
    name: "Bobbatlu / Bakshalu",
    teluguName: "బొబ్బట్లు / భక్షాలు",
    region: "All Regions",
    category: "Festive Sweet",
    image: "assets/images/food-bobbatlu.jpg",
    description: "Golden stuffed sweet flatbread filled with fragrant chana-dal, jaggery, and cardamom—griddled in generous ghee and shared eagerly during Ugadi, Sankranti, and family weddings.",
    tags: ["Ugadi Special", "Jaggery & Ghee", "Sweet Flatbread"]
  },
  {
    id: "sakinalu",
    name: "Telangana Sakinalu",
    teluguName: "తెలంగాణ సకినాలు",
    region: "Telangana",
    category: "Sankranti Snack",
    image: "assets/images/food-sakinalu.jpg",
    description: "Crispy concentric rice-flour spirals studded with toasted white sesame seeds (nuvvulu) and carom seeds (vamu)—lovingly hand-twirled by families across Telangana for Makara Sankranti.",
    tags: ["Sankranti Tradition", "Sesame & Rice", "Crispy"]
  },
  {
    id: "ugadi-pachadi",
    name: "Ugadi Pachadi (Shadruchulu)",
    teluguName: "ఉగాది పచ్చడి (షడ్రుచులు)",
    region: "All Regions",
    category: "Sacred Festive Dish",
    image: "assets/images/food-ugadi-pachadi.jpg",
    description: "The sacred Telugu New Year elixir combining six flavors—sweet jaggery, tangy tamarind, bitter neem flowers, sour raw mango, spicy chili, and salt—reflecting every emotion of life in the year ahead.",
    tags: ["Six Tastes", "Telugu New Year", "Symbolic"]
  }
];
