export const categories = [
  "Tất cả",
  "Cà phê",
  "Matcha & Houjicha",
  "Trà trái cây",
  "Cacao & Thức uống đặc biệt",
  "Bánh ngọt"
];

export const toppingsList = [
  { id: "tp-1", name: "Trân châu đen", enName: "Black Tapioca", image: "/images/toppings/tp-01.png", price: 5000 },
  { id: "tp-2", name: "Trân châu trắng", enName: "White Tapioca", image: "/images/toppings/tp-02.png", price: 5000 },
  { id: "tp-3", name: "Phô mai viên", enName: "Cheese Balls", image: "/images/toppings/tp-03.png", price: 5000 },
  { id: "tp-4", name: "Trân châu giòn", enName: "Crunchy Tapioca", image: "/images/toppings/tp-04.png", price: 5000 },
  { id: "tp-5", name: "Thạch cà phê", enName: "Coffee Jelly", image: "/images/toppings/tp-05.png", price: 5000 },
  { id: "tp-6", name: "Nha đam", enName: "Aloe Vera", image: "/images/toppings/tp-06.png", price: 5000 },
  { id: "tp-7", name: "Sợi bưởi", enName: "Pomelo Fibers", image: "/images/toppings/tp-07.png", price: 5000 },
  { id: "tp-8", name: "Kem muối", enName: "Salted Cream", image: "/images/toppings/tp-08.png", price: 8000 },
  { id: "tp-9", name: "Kem dẻo", enName: "Chewy Cream", image: "/images/toppings/tp-09.png", price: 10000 },
  { id: "tp-10", name: "Kem matcha", enName: "Matcha Cream", image: "/images/toppings/tp-10.png", price: 10000 }
];

const createMatchaVariants = (priceM, priceL) => [
  { id: "japanese", name: "Matcha Nhật", priceM, priceL },
  { id: "oolong", name: "Matcha Ô Long", priceM, priceL },
  { id: "taiwanese", name: "Matcha Đài", priceM: priceM - 5000, priceL: priceL - 5000 }
];

export const products = [
  // ================= 1. CÀ PHÊ (8 món) =================
  {
    id: "cf-01",
    name: "Cà Phê Đá",
    enName: "Vietnamese Iced Coffee",
    category: "Cà phê",
    priceM: 12000,
    priceL: 18000,
    image: "/images/products/cf-01.png",
    description: "Cà phê phin truyền thống đậm đà, vị đắng thanh đặc trưng của hạt Robusta.",
    isBestSeller: false
  },
  {
    id: "cf-02",
    name: "Cà Phê Sữa",
    enName: "Milk Coffee",
    category: "Cà phê",
    priceM: 16000,
    priceL: 22000,
    image: "/images/products/cf-02.png",
    description: "Sự hòa quyện cân bằng giữa cà phê phin nguyên chất và sữa đặc béo ngọt.",
    isBestSeller: true
  },
  {
    id: "cf-03",
    name: "Bạc Xỉu",
    enName: "White Coffee",
    category: "Cà phê",
    priceM: 18000,
    priceL: 25000,
    image: "/images/products/cf-03.png",
    description: "Nhiều sữa tươi béo ngậy điểm xuyết hương cà phê thơm dịu nhẹ nhàng.",
    isBestSeller: true
  },
  {
    id: "cf-04",
    name: "Cà Phê Muối",
    enName: "Salt Coffee",
    category: "Cà phê",
    priceM: 25000,
    priceL: 35000,
    image: "/images/products/cf-04.png",
    description: "Lớp kem muối mặn ngọt bồng bềnh phủ trên nền cà phê sữa đậm vị.",
    isBestSeller: true
  },
  {
    id: "cf-05",
    name: "Cà Phê Kem Dẻo",
    enName: "Coffee With Whipped Cream",
    category: "Cà phê",
    priceM: 35000,
    priceL: 40000,
    image: "/images/products/cf-05.png",
    description: "Cà phê phin kết hợp lớp kem dẻo sánh mịn, béo thơm tan ngay đầu lưỡi.",
    isBestSeller: false
  },
  {
    id: "cf-06",
    name: "Phindi Hạnh Nhân",
    enName: "Almond Phindi Coffee",
    category: "Cà phê",
    priceM: 30000,
    priceL: 40000,
    image: "/images/products/cf-06.png",
    description: "Cà phê phin êm dịu hòa cùng hương hạnh nhân bùi béo đầy cuốn hút.",
    isBestSeller: false
  },
  {
    id: "cf-07",
    name: "Cà Phê Sữa Gấu",
    enName: "Bear Milk Coffee",
    category: "Cà phê",
    priceM: 30000,
    priceL: 40000,
    image: "/images/products/cf-07.png",
    description: "Công thức đặc biệt từ sữa gấu Nestle thơm ngậy quyện cùng cà phê rang mộc.",
    isBestSeller: false
  },
  {
    id: "cf-08",
    name: "Phin Dừa",
    enName: "Coconut Phin Coffee",
    category: "Cà phê",
    priceM: 25000,
    priceL: null,
    image: "/images/products/cf-08.png",
    description: "Cà phê phin thơm lừng kết hợp nước cốt dừa béo thanh mát lạnh.",
    isBestSeller: false
  },

  // ================= 2. MATCHA & HOUJICHA (9 món) =================
  {
    id: "mc-01",
    name: "Matcha Latte",
    enName: "Matcha Latte",
    category: "Matcha & Houjicha",
    priceM: 30000,
    priceL: 45000,
    image: "/images/products/mc-01.png",
    description: "Chọn vị Matcha Nhật, Matcha Ô Long hoặc Matcha Đài pha cùng sữa.",
    isBestSeller: true,
    milkOptions: true,
    matchaVariants: [
      { id: "japanese", name: "Matcha Nhật", priceM: 30000, priceL: 45000 },
      { id: "oolong", name: "Matcha Ô Long", priceM: 30000, priceL: 45000 },
      { id: "taiwanese", name: "Matcha Đài", priceM: 25000, priceL: 40000 }
    ]
  },
  {
    id: "mc-02",
    name: "Matcha Dâu",
    enName: "Strawberry Matcha",
    category: "Matcha & Houjicha",
    priceM: 35000,
    priceL: 45000,
    image: "/images/products/mc-02.png",
    description: "Ba tầng hương vị hài hòa: mứt dâu tây chua ngọt, sữa tươi và Matcha.",
    isBestSeller: true,
    milkOptions: true,
    matchaVariants: createMatchaVariants(35000, 45000)
  },
  {
    id: "mc-03",
    name: "Matcha Xoài",
    enName: "Mango Matcha",
    category: "Matcha & Houjicha",
    priceM: 35000,
    priceL: 45000,
    image: "/images/products/mc-03.png",
    description: "Vị xoài chín nhiệt đới ngọt thơm hòa quyện cùng trà xanh Matcha thanh chát.",
    isBestSeller: false,
    milkOptions: true,
    matchaVariants: createMatchaVariants(35000, 45000)
  },
  {
    id: "mc-04",
    name: "Matcha Cold Whisk",
    enName: "Cold Whisk Matcha",
    category: "Matcha & Houjicha",
    priceM: 35000,
    priceL: 45000,
    image: "/images/products/mc-04.png",
    description: "Matcha được đánh trực tiếp bằng chổi Chasen trong sữa lạnh giúp giữ trọn hương umami.",
    isBestSeller: false,
    matchaVariants: createMatchaVariants(35000, 45000)
  },
  {
    id: "mc-05",
    name: "Matcha Oreo",
    enName: "Oreo Matcha",
    category: "Matcha & Houjicha",
    priceM: 35000,
    priceL: 45000,
    image: "/images/products/mc-05.png",
    description: "Matcha sữa tươi kết hợp vụn bánh quy Oreo giòn rụm thơm bơ cacao.",
    isBestSeller: false,
    milkOptions: true,
    matchaVariants: createMatchaVariants(35000, 45000)
  },
  {
    id: "mc-06",
    name: "Coconut Matcha",
    enName: "Coconut Matcha",
    category: "Matcha & Houjicha",
    priceM: 35000,
    priceL: 45000,
    image: "/images/products/mc-06.png",
    description: "Nước dừa tươi thanh mát phủ lớp kem Matcha đánh bông mịn màng.",
    isBestSeller: false,
    matchaVariants: createMatchaVariants(35000, 45000)
  },
  {
    id: "mc-07",
    name: "Matcha Kem Muối",
    enName: "Salt Cream Matcha",
    category: "Matcha & Houjicha",
    priceM: 35000,
    priceL: 45000,
    image: "/images/products/mc-07.png",
    description: "Matcha đậm vị kết hợp lớp kem muối mặn ngọt béo mịn.",
    isBestSeller: false,
    milkOptions: true,
    matchaVariants: createMatchaVariants(35000, 45000)
  },
  {
    id: "hj-01",
    name: "Hojicha Latte",
    enName: "Hojicha Latte",
    category: "Matcha & Houjicha",
    priceM: 30000,
    priceL: 45000,
    image: "/images/products/hj-01.png",
    description: "Trà xanh rang Nhật Bản mang hương khói ấm áp, kết hợp cùng loại sữa bạn chọn.",
    isBestSeller: true,
    milkOptions: true
  },
  {
    id: "hj-02",
    name: "Houjicha Kem Muối",
    enName: "Salt Cream Houjicha",
    category: "Matcha & Houjicha",
    priceM: 35000,
    priceL: 50000,
    image: "/images/products/hj-02.png",
    description: "Hương trà rang thơm nồng phủ lớp kem muối mặn ngọt đậm đà.",
    isBestSeller: false
  },

  // ================= 3. TRÀ TRÁI CÂY (12 món) =================
  {
    id: "tr-01",
    name: "Trà Vải Lài",
    enName: "Jasmine Lychee Tea",
    category: "Trà trái cây",
    priceM: 25000,
    priceL: null,
    image: "/images/products/tr-01.png",
    description: "Trà lài ủ lạnh thơm hương hoa tự nhiên cùng trái vải ngọt thanh.",
    isBestSeller: true
  },
  {
    id: "tr-02",
    name: "Trà Quýt",
    enName: "Mandarin Tea",
    category: "Trà trái cây",
    priceM: 25000,
    priceL: 35000,
    image: "/images/products/tr-02.png",
    description: "Hương quýt tươi chua ngọt dịu nhẹ hòa quyện cùng nền trà thanh mát.",
    isBestSeller: false
  },
  {
    id: "tr-03",
    name: "Trà Lài Thơm",
    enName: "Jasmine Pineapple Tea",
    category: "Trà trái cây",
    priceM: 25000,
    priceL: 35000,
    image: "/images/products/tr-03.png",
    description: "Trà lài ủ lạnh kết hợp vị thơm chín ngọt dịu và thanh mát.",
    isBestSeller: false
  },
  {
    id: "tr-04",
    name: "Trà Kiwi Bạc Hà",
    enName: "Kiwi Mint Tea",
    category: "Trà trái cây",
    priceM: 30000,
    priceL: 40000,
    image: "/images/products/tr-04.png",
    description: "Kiwi chua ngọt kết hợp bạc hà mát lạnh trên nền trà thanh nhẹ.",
    isBestSeller: false
  },
  {
    id: "tr-05",
    name: "Trà Đào",
    enName: "Peach Tea",
    category: "Trà trái cây",
    priceM: 25000,
    priceL: 35000,
    image: "/images/products/tr-05.png",
    description: "Trà trái cây thơm hương đào chín, thanh mát và dễ uống.",
    isBestSeller: false
  },
  {
    id: "tr-06",
    name: "Trà Kiwi Nho",
    enName: "Kiwi Grape Tea",
    category: "Trà trái cây",
    priceM: 30000,
    priceL: 40000,
    image: "/images/products/tr-06.png",
    description: "Vị kiwi tươi và nho ngọt mọng hòa quyện cùng trà mát lạnh.",
    isBestSeller: false
  },
  {
    id: "tr-07",
    name: "Trà Tắc",
    enName: "Kumquat Tea",
    category: "Trà trái cây",
    priceM: 20000,
    priceL: 30000,
    image: "/images/products/tr-07.png",
    description: "Trà tắc chua ngọt dịu nhẹ, giải khát sảng khoái.",
    isBestSeller: false
  },
  {
    id: "tr-08",
    name: "Trà Tắc Bạc Hà",
    enName: "Kumquat Mint Tea",
    category: "Trà trái cây",
    priceM: 25000,
    priceL: 35000,
    image: "/images/products/tr-08.png",
    description: "Tắc tươi pha cùng trà và bạc hà tạo nên vị chua ngọt mát lạnh.",
    isBestSeller: false
  },
  {
    id: "tr-09",
    name: "Trà Lài Kem Muối",
    enName: "Jasmine Tea With Salt Cream",
    category: "Trà trái cây",
    priceM: 30000,
    priceL: 40000,
    image: "/images/products/tr-09.png",
    description: "Trà lài thơm dịu phủ lớp kem muối béo mặn hài hòa.",
    isBestSeller: false
  },
  {
    id: "tr-10",
    name: "Trà Lài Sen Xanh",
    enName: "Jasmine Tea With Green Lotus",
    category: "Trà trái cây",
    priceM: 30000,
    priceL: 40000,
    image: "/images/products/tr-10.png",
    description: "Trà lài kết hợp hương sen xanh nhẹ nhàng và thanh tao.",
    isBestSeller: false
  },
  {
    id: "tr-11",
    name: "Trà Tắc Mật Ong",
    enName: "Honey Kumquat Tea",
    category: "Trà trái cây",
    priceM: 25000,
    priceL: 35000,
    image: "/images/products/tr-11.png",
    description: "Vị ngọt thanh của mật ong hòa cùng nước tắc tươi dịu nhẹ.",
    isBestSeller: false
  },
  {
    id: "tr-12",
    name: "Trà Lài Sủi Bọt",
    enName: "Sparkling Jasmine Tea",
    category: "Trà trái cây",
    priceM: 10000,
    priceL: null,
    image: "/images/products/tr-12.png",
    description: "Trà lài tươi sủi bọt nhẹ nhàng, thanh mát và cực kỳ dễ uống.",
    isBestSeller: false
  },

  // ================= 4. CACAO & THỨC UỐNG ĐẶC BIỆT (11 món) =================
  {
    id: "cc-01",
    name: "Cacao Latte",
    enName: "Cocoa Latte",
    category: "Cacao & Thức uống đặc biệt",
    priceM: 25000,
    priceL: 35000,
    image: "/images/products/cc-01.png",
    description: "Bột cacao nguyên chất hòa cùng sữa tươi tạo nên hương vị đậm đà êm ái.",
    isBestSeller: false,
    milkOptions: true
  },
  {
    id: "cc-02",
    name: "Cacao Bạc Hà",
    enName: "Mint Cocoa",
    category: "Cacao & Thức uống đặc biệt",
    priceM: 30000,
    priceL: 40000,
    image: "/images/products/cc-02.png",
    description: "Vị cacao đắng nhẹ kết hợp hương bạc hà the mát sảng khoái.",
    isBestSeller: false
  },
  {
    id: "cc-03",
    name: "Cacao Oreo",
    enName: "Oreo Cocoa",
    category: "Cacao & Thức uống đặc biệt",
    priceM: 30000,
    priceL: 40000,
    image: "/images/products/cc-03.png",
    description: "Cacao sữa béo ngậy rắc thêm vụn bánh Oreo giòn tan hấp dẫn.",
    isBestSeller: true
  },
  {
    id: "cc-04",
    name: "Cacao Sữa Chuối",
    enName: "Banana Milk Cocoa",
    category: "Cacao & Thức uống đặc biệt",
    priceM: 30000,
    priceL: 40000,
    image: "/images/products/cc-04.png",
    description: "Sự kết hợp ngọt ngào giữa sữa chuối Hàn Quốc và bột cacao nguyên chất.",
    isBestSeller: false
  },
  {
    id: "mk-01",
    name: "Sen Dừa Mát",
    enName: "Refreshing Coconut Lotus",
    category: "Cacao & Thức uống đặc biệt",
    priceM: 25000,
    priceL: 35000,
    image: "/images/products/mk-01.png",
    description: "Nước dừa tươi thanh ngọt kết hợp hạt sen ninh mềm bùi bùi.",
    isBestSeller: false
  },
  {
    id: "mk-02",
    name: "Trà Sữa Lài",
    enName: "Jasmine Milk Tea",
    category: "Cacao & Thức uống đặc biệt",
    priceM: 20000,
    priceL: null,
    image: "/images/products/mk-02.png",
    description: "Trà sữa hương hoa lài thanh nhẹ, ngọt vừa không ngấy.",
    isBestSeller: false
  },
  {
    id: "mk-03",
    name: "Sữa Dâu Sấy Thăng Hoa",
    enName: "Freeze-Dried Strawberry Milk",
    category: "Cacao & Thức uống đặc biệt",
    priceM: 30000,
    priceL: 40000,
    image: "/images/products/mk-03.png",
    description: "Sữa tươi kết hợp mứt dâu và dâu tây sấy thăng hoa giòn tan giữ trọn vị chua ngọt.",
    isBestSeller: true
  },
  {
    id: "mk-04",
    name: "Sữa Chuối Socola",
    enName: "Chocolate Banana Milk",
    category: "Cacao & Thức uống đặc biệt",
    priceM: 35000,
    priceL: 45000,
    image: "/images/products/mk-04.png",
    description: "Sữa chuối thơm lừng phủ sốt socola đậm đà béo ngậy.",
    isBestSeller: false
  },
  {
    id: "mk-05",
    name: "Sữa Chuối Sấy Giòn",
    enName: "Crispy Dried Banana Milk",
    category: "Cacao & Thức uống đặc biệt",
    priceM: 30000,
    priceL: 40000,
    image: "/images/products/mk-05.png",
    description: "Sữa tươi chuối ngọt dịu rắc thêm topping chuối sấy giòn vui miệng.",
    isBestSeller: false
  },
  {
    id: "mk-06",
    name: "Bạc Hà Latte",
    enName: "Mint Latte",
    category: "Cacao & Thức uống đặc biệt",
    priceM: 20000,
    priceL: 30000,
    image: "/images/products/mk-06.png",
    description: "Sữa tươi đánh bông kết hợp siro bạc hà xanh mát lành.",
    isBestSeller: false,
    milkOptions: true
  },
  {
    id: "mk-07",
    name: "Trà Sữa Gạo",
    enName: "Roasted Rice Milk Tea",
    category: "Cacao & Thức uống đặc biệt",
    priceM: 20000,
    priceL: null,
    image: "/images/products/mk-07.png",
    description: "Trà sữa mang hương gạo rang thơm ấm dịu dàng.",
    isBestSeller: false
  },
  
  // ================= 5. BÁNH NGỌT (8 món) =================
  {
    id: "bk-01",
    name: "Croissant Trứng Muối",
    enName: "Salted Egg Croissant",
    category: "Bánh ngọt",
    priceM: 35000,
    priceL: null,
    isDrink: false,
    image: "/images/products/bn-01.png",
    description: "Vỏ bánh ngàn lớp giòn rụm thơm bơ Pháp, nhân sốt trứng muối tan chảy béo bùi.",
    isBestSeller: true
  },
  {
    id: "bk-02",
    name: "Tiramisu Cà Phê",
    enName: "Classic Coffee Tiramisu",
    category: "Bánh ngọt",
    priceM: 45000,
    priceL: null,
    isDrink: false,
    image: "/images/products/bn-02.png",
    description: "Cốt bánh ladyfinger thấm đẫm Espresso hòa quyện kem phô mai Mascarpone mềm mịn.",
    isBestSeller: true
  },
  {
    id: "bk-03",
    name: "Mousse chanh dây",
    enName: "Passion Fruit Mousse",
    category: "Bánh ngọt",
    priceM: 42000,
    priceL: null,
    isDrink: false,
    image: "/images/products/bn-03.png",
    description: "Mousse chanh dây chua ngọt dịu nhẹ, mềm mịn và thơm mát.",
    isBestSeller: false
  },
  {
    id: "bk-04",
    name: "Mousse matcha",
    enName: "Matcha Mousse",
    category: "Bánh ngọt",
    priceM: 42000,
    priceL: null,
    isDrink: false,
    image: "/images/products/bn-04.png",
    description: "Mousse matcha thanh dịu kết hợp lớp kem béo mịn.",
    isBestSeller: false
  },
  {
    id: "bk-05",
    name: "Cheesecake hạt dẻ",
    enName: "Chestnut Cheesecake",
    category: "Bánh ngọt",
    priceM: 45000,
    priceL: null,
    isDrink: false,
    image: "/images/products/bn-05.png",
    description: "Cheesecake béo mịn phủ vị hạt dẻ thơm bùi.",
    isBestSeller: false
  },
  {
    id: "bk-06",
    name: "The Rosie Fox",
    enName: "The Rosie Fox",
    category: "Bánh ngọt",
    priceM: 50000,
    priceL: null,
    isDrink: false,
    image: "/images/products/bn-06.png",
    description: "Món tráng miệng tạo hình cáo nhỏ ngọt ngào, mềm mịn.",
    isBestSeller: false
  },
  {
    id: "bk-07",
    name: "Sweet Frog Prince",
    enName: "Sweet Frog Prince",
    category: "Bánh ngọt",
    priceM: 50000,
    priceL: null,
    isDrink: false,
    image: "/images/products/bn-07.png",
    description: "Bánh mousse tạo hình ếch xanh đáng yêu, ngọt dịu và béo mịn.",
    isBestSeller: false
  },
  {
    id: "bk-08",
    name: "Little Milky White",
    enName: "Little Milky White",
    category: "Bánh ngọt",
    priceM: 50000,
    priceL: null,
    isDrink: false,
    image: "/images/products/bn-08.png",
    description: "Bánh mousse sữa tạo hình bò con xinh xắn, thơm béo mềm mịn.",
    isBestSeller: false
  }
];