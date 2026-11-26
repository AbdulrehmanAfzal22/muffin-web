import {MessageCircle} from 'lucide-react';
import {Link} from 'react-router-dom';
import {brandContact} from '../config/brand';
import WhatsAppIcon from './WhatsAppIcon';
import './FloatingSupportButton.css';
export default function FloatingSupportButton(){const url=brandContact.whatsappNumber ? brandContact.whatsappUrl : null;return <nav className="floating-support-group" aria-label="Customer support">{url&&<a className="floating-whatsapp-button" href={`${url}?text=${encodeURIComponent('Hello Mellow Muffin, I need help with my order.')}`} target="_blank" rel="noreferrer" aria-label="Chat with Mellow Muffin on WhatsApp" title="WhatsApp"><WhatsAppIcon/><span>WhatsApp</span></a>}<Link className="floating-support-button" to="/contact-support" aria-label="Contact Support" title="Contact Support"><MessageCircle size={19} strokeWidth={1.7} aria-hidden="true"/><span>Contact Support</span></Link></nav>;}
