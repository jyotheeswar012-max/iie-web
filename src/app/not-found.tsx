import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
export default function NotFound(){return <div className="ag-page"><div className="ag-page-heading"><h1>Page not found.</h1><p>Explore the current AgroShield tools from the home page.</p></div><Link className="ag-button" href="/">Go home <ArrowRight size={17}/></Link></div>;}
