import { Link, useNavigate } from "react-router-dom";
import { APIURL } from "../data/dynamiqueData";
import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { 
  ArrowLeft,
  EnvelopeOpen,
  CheckCircle,
  XCircle,
  Clock,
  ChartLineUp
} from "phosphor-react";
import { Container, Card, Button, Badge, Spinner, Alert } from 'react-bootstrap';

export default function Activities() {
  const token = localStorage.getItem('authToken');
  const [activities, setActivities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const navigate = useNavigate();

  // Fetch activities
  useEffect(() => {
    const fetchActivities = async () => {
      try {
        setLoading(true);
        const response = await fetch(APIURL + "activities", {
          method: "GET",
          headers: {
            'Authorization': `Bearer ${token}`,
          },
        });
        const data = await response.json();
        
        if (data.all_activities) {
          setActivities(data.all_activities);
        } else {
          setError('No activities data received');
        }
      } catch (err) {
        console.error('Activities fetch error:', err);
        setError('Failed to load activities');
      } finally {
        setLoading(false);
      }
    };

    fetchActivities();
  }, [token]);

  // Format date
  const formatDate = (dateString) => {
    const options = { 
      year: 'numeric', 
      month: 'short', 
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    };
    return new Date(dateString).toLocaleDateString(undefined, options);
  };

  // Get status icon
  const getStatusIcon = (status) => {
    switch(status) {
      case 'success':
        return <CheckCircle size={20} weight="fill" className="text-success" />;
      case 'failed':
        return <XCircle size={20} weight="fill" className="text-danger" />;
      default:
        return <Clock size={20} weight="fill" className="text-warning" />;
    }
  };

  return (
    <div className="min-vh-100 p-3"
      style={{
        background: 'linear-gradient(135deg, #f0f9f0 0%, #ffffff 100%)'
      }}>
      
      {/* Header with back button */}
      <motion.div 
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="d-flex justify-content-between align-items-center mb-5"
      >
        <motion.div
          whileHover={{ x: -5 }}
          whileTap={{ scale: 0.95 }}
        >
          <Button 
            variant="outline-success" 
            onClick={() => navigate('/dashboard')}
            className="d-flex align-items-center"
          >
            <ArrowLeft className="me-2" size={18} />
            Back to Dashboard
          </Button>
        </motion.div>
        
        <motion.h1
          className="display-5 fw-bold mb-0"
          style={{ 
            color: '#28a745',
            textShadow: '0 2px 4px rgba(0,0,0,0.05)'
          }}
        >
          <span className="gradient-text">All Activities</span>
        </motion.h1>
        
        <div style={{ width: '150px' }}></div> {/* Spacer for alignment */}
      </motion.div>

      {/* Stats Summary */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.2 }}
        className="mb-5"
      >
        <Card className="border-0 bg-white shadow-card">
          <Card.Body className="d-flex justify-content-around align-items-center flex-wrap">
            <div className="text-center px-3 py-2">
              <h5 className="text-muted mb-1">Total</h5>
              <h3 className="mb-0" style={{ color: '#28a745' }}>
                {activities.length}
              </h3>
            </div>
            <div className="text-center px-3 py-2">
              <h5 className="text-muted mb-1">Successful</h5>
              <h3 className="mb-0" style={{ color: '#28a745' }}>
                {activities.filter(a => a.status === 'success').length}
              </h3>
            </div>
            <div className="text-center px-3 py-2">
              <h5 className="text-muted mb-1">Failed</h5>
              <h3 className="mb-0" style={{ color: '#28a745' }}>
                {activities.filter(a => a.status === 'failed').length}
              </h3>
            </div>
            <div className="text-center px-3 py-2">
              <h5 className="text-muted mb-1">Last Activity</h5>
              <h3 className="mb-0" style={{ color: '#28a745' }}>
                {activities.length > 0 ? formatDate(activities[0].created_at) : 'None'}
              </h3>
            </div>
          </Card.Body>
        </Card>
      </motion.div>

      {/* Main Content */}
      <Container className="mb-5 px-0">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
        >
          <Card className="border-0 bg-white shadow-card">
            <Card.Body>
              <div className="d-flex justify-content-between align-items-center mb-4">
                <h5 className="mb-0" style={{ color: '#218838' }}>
                  Email Activities
                </h5>
                <Badge bg="success" pill>
                  {loading ? 'Loading...' : `${activities.length} records`}
                </Badge>
              </div>
              
              {loading ? (
                <div className="text-center py-5">
                  <Spinner animation="border" variant="success" />
                  <p className="mt-3 text-muted">Loading activities...</p>
                </div>
              ) : error ? (
                <Alert variant="danger" className="text-center">
                  {error}
                </Alert>
              ) : activities.length === 0 ? (
                <div className="text-center py-5">
                  <EnvelopeOpen size={48} weight="duotone" className="mb-3" color="#6c757d" />
                  <p className="text-muted">No activities recorded yet</p>
                </div>
              ) : (
                <div className="activity-timeline">
                  {activities.map((activity, index) => (
                    <motion.div
                      key={index}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: 0.05 * index }}
                      className="activity-item p-4 border-bottom"
                    >
                      <div className="d-flex">
                        <div className="flex-shrink-0 me-3">
                          {getStatusIcon(activity.status || 'success')}
                        </div>
                        <div className="flex-grow-1">
                          <div className="d-flex justify-content-between align-items-start">
                            <div>
                              <h6 className="mb-1">
                                {activity.template?.subject || 'No subject'}
                              </h6>
                              <p className="mb-1 small text-muted">
                                To: {activity.destinatiare?.name || 'Unknown'} 
                                ({activity.destinatiare?.email || 'No email'})
                              </p>
                            </div>
                            <small className="text-muted">
                              {formatDate(activity.created_at)}
                            </small>
                          </div>
                          
                          <div className="mt-2 d-flex flex-wrap gap-2">
                            <Badge bg="light" text="dark" className="d-flex align-items-center">
                              <ChartLineUp size={16} className="me-1" />
                              Template: {activity.template?.subject || 'Unknown'}
                            </Badge>
                            <Badge bg="light" text="dark">
                              Status: {activity.status || 'success'}
                            </Badge>
                          </div>
                        </div>
                      </div>
                    </motion.div>
                  ))}
                </div>
              )}
            </Card.Body>
          </Card>
        </motion.div>
      </Container>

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
          border-radius: 12px;
        }
        .activity-item {
          transition: all 0.3s ease;
        }
        .activity-item:hover {
          background-color: rgba(40, 167, 69, 0.05);
        }
        .activity-timeline {
          position: relative;
        }
        .activity-timeline::before {
          content: '';
          position: absolute;
          top: 0;
          bottom: 0;
          left: 24px;
          width: 2px;
          background-color: rgba(40, 167, 69, 0.1);
        }
      `}</style>
    </div>
  );
}