import { ArrowRight } from 'lucide-react';

export default function PromoBanner() {
  const shopDeals = () => {
    document.getElementById('featured-products')?.scrollIntoView({
      behavior: 'smooth',
      block: 'start',
    });
  };

 
}