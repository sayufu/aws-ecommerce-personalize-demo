export interface Product {
  id: string;
  title: string;
  brand: string;
  description: string;
  price: number;
  currency: string;
  image: string;
  rating: number;
  reviewsCount: number;
  category: string;
}

export const products: Product[] = [
  {
    id: "1",
    title: "Saucony Men's Kinvara 13 Running Shoe",
    brand: "Saucony",
    description: "When it comes to lightweight speed, nothing crushes the competition like the Kinvara. And this just so happens to be our lightest one yet. With more speed contouring and its signature flexible feel, it pushes you forward without holding anything back.",
    price: 57.79,
    currency: "USD",
    image: "https://m.media-amazon.com/images/I/71QeGmahUnL._AC_UX500_.jpg",
    rating: 4.6,
    reviewsCount: 702,
    category: "Running Shoes"
  },
  {
    id: "2",
    title: "Nike Air Zoom Pegasus 40",
    brand: "Nike",
    description: "The Nike Air Zoom Pegasus 40 continues to put a spring in your step, using the same responsive foam as its predecessor. Cushioning is placed closer to the foot for better responsiveness.",
    price: 89.99,
    currency: "USD",
    image: "https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=500&h=500&fit=crop",
    rating: 4.7,
    reviewsCount: 1234,
    category: "Running Shoes"
  },
  {
    id: "3",
    title: "Adidas Ultraboost 23",
    brand: "Adidas",
    description: "Experience incredible energy return with the Ultraboost 23. Featuring responsive Boost cushioning and a Continental rubber outsole for superior traction.",
    price: 95.50,
    currency: "USD",
    image: "https://images.unsplash.com/photo-1608231387042-66d1773070a5?w=500&h=500&fit=crop",
    rating: 4.8,
    reviewsCount: 892,
    category: "Running Shoes"
  },
  {
    id: "4",
    title: "New Balance Fresh Foam 1080v13",
    brand: "New Balance",
    description: "The Fresh Foam 1080v13 delivers a soft, cushioned ride with a plush Fresh Foam midsole and smooth heel-to-toe transition.",
    price: 74.99,
    currency: "USD",
    image: "https://images.unsplash.com/photo-1605408499391-6368c628ef42?w=500&h=500&fit=crop",
    rating: 4.5,
    reviewsCount: 456,
    category: "Running Shoes"
  },
  {
    id: "5",
    title: "Brooks Ghost 15",
    brand: "Brooks",
    description: "The Brooks Ghost 15 provides neutral support with smooth transitions and soft cushioning for a comfortable run mile after mile.",
    price: 82.00,
    currency: "USD",
    image: "https://images.unsplash.com/photo-1595950653106-6c9ebd614d3a?w=500&h=500&fit=crop",
    rating: 4.7,
    reviewsCount: 678,
    category: "Running Shoes"
  },
  {
    id: "6",
    title: "Asics Gel-Nimbus 25",
    brand: "Asics",
    description: "The Gel-Nimbus 25 offers maximum cushioning with FlyteFoam Blast Plus ECO technology for a softer landing and energized toe-off.",
    price: 99.99,
    currency: "USD",
    image: "https://images.unsplash.com/photo-1551107696-a4b0c5a0d9a2?w=500&h=500&fit=crop",
    rating: 4.6,
    reviewsCount: 534,
    category: "Running Shoes"
  },
  {
    id: "7",
    title: "Hoka Clifton 9",
    brand: "Hoka",
    description: "The Clifton 9 delivers a lightweight, responsive ride with a plush cushioned midsole and breathable upper mesh.",
    price: 88.50,
    currency: "USD",
    image: "https://images.unsplash.com/photo-1606107557195-0e29a4b5b4aa?w=500&h=500&fit=crop",
    rating: 4.8,
    reviewsCount: 912,
    category: "Running Shoes"
  },
  {
    id: "8",
    title: "Puma Velocity Nitro 2",
    brand: "Puma",
    description: "The Velocity Nitro 2 features advanced nitrogen-infused foam for responsive cushioning and a smooth ride.",
    price: 65.00,
    currency: "USD",
    image: "https://images.unsplash.com/photo-1600185365926-3a2ce3cdb9eb?w=500&h=500&fit=crop",
    rating: 4.4,
    reviewsCount: 321,
    category: "Running Shoes"
  },
  {
    id: "9",
    title: "Under Armour HOVR Sonic 5",
    brand: "Under Armour",
    description: "The HOVR Sonic 5 provides a zero-gravity feel to maintain energy return and eliminate impact step after step.",
    price: 71.99,
    currency: "USD",
    image: "https://images.unsplash.com/photo-1603787081207-362bcef7f035?w=500&h=500&fit=crop",
    rating: 4.5,
    reviewsCount: 267,
    category: "Running Shoes"
  },
  {
    id: "10",
    title: "Mizuno Wave Rider 26",
    brand: "Mizuno",
    description: "The Wave Rider 26 combines soft cushioning with a smooth ride using Mizuno Enerzy foam technology.",
    price: 77.50,
    currency: "USD",
    image: "https://images.unsplash.com/photo-1549298916-b41d501d3772?w=500&h=500&fit=crop",
    rating: 4.6,
    reviewsCount: 445,
    category: "Running Shoes"
  },
  {
    id: "11",
    title: "Reebok Floatride Energy 5",
    brand: "Reebok",
    description: "The Floatride Energy 5 delivers lightweight, responsive cushioning with a breathable Flexweave upper.",
    price: 59.99,
    currency: "USD",
    image: "https://images.unsplash.com/photo-1552346154-21d32810aba3?w=500&h=500&fit=crop",
    rating: 4.3,
    reviewsCount: 189,
    category: "Running Shoes"
  },
  {
    id: "12",
    title: "On Cloudflow 4",
    brand: "On",
    description: "The Cloudflow 4 is engineered for tempo runs with CloudTec cushioning and a responsive Speedboard.",
    price: 92.00,
    currency: "USD",
    image: "https://images.unsplash.com/photo-1460353581641-37baddab0fa2?w=500&h=500&fit=crop",
    rating: 4.7,
    reviewsCount: 556,
    category: "Running Shoes"
  }
];
