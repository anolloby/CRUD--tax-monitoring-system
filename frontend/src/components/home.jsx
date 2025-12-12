import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { FaFacebook, FaYoutube, FaTelegram, FaChevronDown, FaChevronUp } from 'react-icons/fa';
import { motion } from 'framer-motion';
import './home.css'; 
import './admin.css';
import { Line } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
} from 'chart.js';
import './home.css';

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, Legend);

const Home = () => {
  const [username, setUsername] = useState('');
  const [expandedSection, setExpandedSection] = useState(null);
  const [exchangeRate, setExchangeRate] = useState(null);
  const [taxRevenueData, setTaxRevenueData] = useState(null);
  const navigate = useNavigate();

  // Auth check
  useEffect(() => {
    const storedUser = JSON.parse(localStorage.getItem('user'));
    if (storedUser?.username) {
      setUsername(storedUser.username);
    } else {
      navigate('/login');
    }
  }, [navigate]);

  // Fetch USD-PHP exchange rate (mock API)
  useEffect(() => {
    const fetchExchangeRate = async () => {
      try {
        // Mock API response (replace with real API)
        const mockRate = Math.random() * 2 + 54; // Random rate between 54-56 PHP/USD
        setExchangeRate(mockRate.toFixed(2));
      } catch (error) {
        console.error("Failed to fetch exchange rate:", error);
      }
    };
    fetchExchangeRate();
  }, []);

  // Mock tax revenue data (replace with real API)
  useEffect(() => {
    const generateTaxRevenueData = () => {
      const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun','july','aug','sep','oct','nov','dec'];
      // Random values for each month (1,000-1,500B PHP)
      const data = months.map(() => Math.floor(Math.random() * 500) + 1000); // Random values (1,000-1,500B PHP)
      setTaxRevenueData({
        labels: months,
        datasets: [{
          label: 'Philippine Tax Revenue (Billion PHP)',
          data,
          borderColor: '#4CAF50',
          backgroundColor: 'rgba(0, 0, 0, 0.2)',
          tension: 0.3,
        }],
      });
    };
    generateTaxRevenueData();
  }, []);

  const taxReferences = [
    { name: 'BIR Philippines', url: 'https://www.bir.gov.ph/', img: 'bir-logo.png' },
    { name: 'Tax Laws', url: 'https://www.dof.gov.ph/tax-reform/', img: 'tax-logo.png' },
  ];

  const taxLaws = [
    {
      title: 'Tax Reform Act of 1997 (RA 8424)',
      summary: 'Basis of the Philippine tax system. CIT, VAT, and excise taxes.',
      details: [
        'Corporate Income Tax (CIT): Varies by business type.',
        'VAT: 12% on goods/services (some exemptions).',
        'Excise Tax: Petroleum, tobacco, alcohol.',
      ],
      link: 'https://www.officialgazette.gov.ph/1997/12/11/republic-act-no-8424/',
    },
    {
      title: 'TRAIN Law (RA 10963)',
      summary: 'Simplified tax system. Lowered CIT to 25%, expanded VAT.',
      details: [
        'CIT reduced from 30% to 25%.',
        'Removed VAT exemptions (broader base).',
        'Higher excise taxes on fuel, cars, sugary drinks.',
      ],
      link: 'https://www.dof.gov.ph/tax-reform/',
    },
    {
      title: 'CREATE Act (RA 11534)',
      summary: 'Competitive business taxes. CIT cuts for MSMEs (20%).',
      details: [
        'CIT: 25% (large corps), 20% (MSMEs).',
        'Modernized fiscal incentives.',
      ],
      link: 'https://www.officialgazette.gov.ph/2021/03/26/republic-act-no-11534/',
    },
    {
      title: 'Digital Services Tax (RA 12023)',
      summary: '12% VAT on foreign digital services.',
      details: [
        'Applies to streaming, e-commerce, ads.',
        'Non-resident providers must register.',
      ],
      link: 'https://www.officialgazette.gov.ph/',
    },
  ];

  const toggleSection = (index) => {
    setExpandedSection(expandedSection === index ? null : index);
  };

  return (
    <motion.div
      className="dashboard-container"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.5 }}
    >
      <header className="dashboard-header">
        <motion.h1
          initial={{ y: -20 }}
          animate={{ y: 0 }}
          transition={{ delay: 0.2 }}
        >
          Welcome back, {username} 👋
        </motion.h1>
        <p>Tax references and analytics for the Philippines</p>
      </header>

      {/* Exchange Rate Display */}
      {exchangeRate && (
        <motion.div
          className="exchange-rate-box"
          initial={{ scale: 0.9 }}
          animate={{ scale: 1 }}
        >
          <h3>💵 USD to PHP: <strong>₱{exchangeRate}</strong></h3>
        </motion.div>
      )}

      {/* Tax Reference Grid */}
      <motion.section
        className="image-grid"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.3 }}
      >
        {taxReferences.map((site, index) => (
          <motion.a
            key={index}
            href={site.url}
            target="_blank"
            rel="noopener noreferrer"
            className="grid-item"
            whileHover={{ scale: 1.05 }}
          >
            <div className="img-placeholder">{site.name.charAt(0)}</div>
            <p>{site.name}</p>
          </motion.a>
        ))}
      </motion.section>

      {/* Tax Laws (Collapsible) */}
      <div className="tax-laws-container">
        <h2>📜 Philippine Tax Laws</h2>
        {taxLaws.map((law, index) => (
          <motion.div
            key={index}
            className="tax-law-card"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 * index }}
          >
            <div className="law-header" onClick={() => toggleSection(index)}>
              <h3>{law.title}</h3>
              {expandedSection === index ? <FaChevronUp /> : <FaChevronDown />}
            </div>
            {expandedSection === index && (
              <motion.div
                className="law-details"
                initial={{ height: 0 }}
                animate={{ height: 'auto' }}
                exit={{ height: 0 }}
              >
                <p>{law.summary}</p>
                <ul>
                  {law.details.map((detail, i) => (
                    <li key={i}>{detail}</li>
                  ))}
                </ul>
                <a href={law.link} target="_blank" rel="noopener noreferrer">
                  Read more →
                </a>
              </motion.div>
            )}
          </motion.div>
        ))}
      </div>

      {/* Tax Revenue Graph */}
      {taxRevenueData && (
        <motion.div
          className="analytics-box"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.4 }}
        >
          <h2>📊 Philippine Tax Revenue (2024)</h2>
          <div className="chart-container">
            <Line
              data={taxRevenueData}
              options={{
                responsive: true,
                plugins: {
                  legend: { position: 'top' },
                  tooltip: { mode: 'index' },
                },
              }}
            />
          </div>
        </motion.div>
      )}

      {/* Footer */}
      <motion.footer
        className="dashboard-footer"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.5 }}
      >
        <p>&copy; {new Date().getFullYear()} Tax Monitoring System</p>
        <div className="social-icons">
          <a href="https://facebook.com" aria-label="Facebook" target="_blank" rel="noopener noreferrer">
            <FaFacebook />
          </a>
          <a href="https://youtube.com" aria-label="YouTube" target="_blank" rel="noopener noreferrer">
            <FaYoutube />
          </a>
          <a href="https://telegram.org" aria-label="Telegram" target="_blank" rel="noopener noreferrer">
            <FaTelegram />
          </a>
        </div>
      </motion.footer>
    </motion.div>
  );
};

export default Home;