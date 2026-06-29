import { PaperPlaneTilt, ChartLine, Envelope, RocketLaunch } from "phosphor-react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { Container, Row, Col, Card } from 'react-bootstrap';

export default function Principale() {
  return (
    <div className="min-vh-100 d-flex flex-column align-items-center justify-content-center p-3"
      style={{
        background: 'linear-gradient(135deg, #f0f9f0 0%, #ffffff 100%)'
      }}>
      
      {/* Main content */}
      <motion.div 
        initial={{ scale: 0.95, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ duration: 0.6 }}
        className="text-center mx-auto"
        style={{ 
          maxWidth: '1200px'
        }}
      >
        <motion.h1
          initial={{ y: -20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ duration: 0.6, delay: 0.2 }}
          className="display-4 fw-bold mb-4"
          style={{ 
            color: '#28a745',
            textShadow: '0 2px 4px rgba(0,0,0,0.05)'
          }}
        >
          <span className="d-block">Welcome to</span>
          <span className="gradient-text">MultiMail Platform</span>
        </motion.h1>
        
        <motion.p
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.4 }}
          className="lead mb-5"
          style={{ 
            color: '#6c757d',
            maxWidth: '700px',
            margin: '0 auto'
          }}
        >
          Send mass emails efficiently and track your campaigns with our powerful tools
        </motion.p>
        
        <Container className="mb-5 px-4">
          <Row className="g-4 justify-content-center">
            {features.map((feature, index) => (
              <Col key={index} xs={12} md={6} lg={4}>
                <motion.div
                  initial={{ opacity: 0, y: 30 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ 
                    duration: 0.5, 
                    delay: 0.5 + index * 0.15,
                    type: 'spring',
                    stiffness: 100
                  }}
                >
                  <Card className="h-100 border-0 bg-white shadow-card hover-card">
                    <Card.Body className="text-center p-4 d-flex flex-column">
                      <div className="icon-wrapper mb-3">
                        <motion.div
                          whileHover={{ scale: 1.1 }}
                          className="d-inline-block"
                        >
                          {feature.icon}
                        </motion.div>
                      </div>
                      <Card.Title className="fs-4 fw-semibold mb-2" style={{ color: '#218838' }}>
                        {feature.title}
                      </Card.Title>
                      <Card.Text className="text-secondary mb-3 flex-grow-1">
                        {feature.description}
                      </Card.Text>
                    </Card.Body>
                  </Card>
                </motion.div>
              </Col>
            ))}
          </Row>
        </Container>
        
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5, delay: 1, type: 'spring' }}
        >
          <Link 
            to="/login" 
            className="btn btn-action rounded-pill px-4 py-3 shadow"
          >
            <span className="d-flex align-items-center justify-content-center">
              Get Started
              <RocketLaunch className="ms-2" size={20} />
            </span>
          </Link>
        </motion.div>
      </motion.div>

      {/* Custom styles */}
      <style jsx>{`
        .gradient-text {
          background: linear-gradient(90deg, #28a745, #218838);
          -webkit-background-clip: text;
          background-clip: text;
          color: transparent;
          display: inline-block;
        }
        .shadow-card {
          box-shadow: 0 4px 20px rgba(40, 167, 69, 0.08);
          transition: all 0.3s cubic-bezier(0.25, 0.8, 0.25, 1);
        }
        .hover-card:hover {
          transform: translateY(-5px);
          box-shadow: 0 8px 25px rgba(40, 167, 69, 0.12);
        }
        .btn-action {
          background-color: #28a745;
          color: white;
          border: none;
          font-weight: 500;
          transition: all 0.3s;
        }
        .btn-action:hover {
          background-color: #218838;
          transform: scale(1.05);
        }
        .icon-wrapper :global(svg) {
          color: #28a745;
          font-size: 2.5rem;
        }
      `}</style>
    </div>
  );
}

const features = [
  {
    icon: <PaperPlaneTilt weight="duotone" size={48} />,
    title: "Bulk Sending",
    description: "Send emails to multiple recipients at once with personalized content"
  },
  {
    icon: <ChartLine weight="duotone" size={48} />,
    title: "Analytics",
    description: "Track open rates, clicks and engagement metrics"
  },
  {
    icon: <Envelope weight="duotone" size={48} />,
    title: "Templates",
    description: "Use pre-designed templates or create your own"
  }
];