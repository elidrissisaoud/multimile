import { Link, useNavigate } from "react-router-dom";
import { APIURL } from "../data/dynamiqueData";
import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { 
  SignOut, 
  SquaresFour, 
  User,
  ChartLineUp,
  ListChecks,
  EnvelopeOpen,
  UserList,
  Share,
  ArrowLeft,
  CheckCircle,
} from "phosphor-react";
import { Container, Row, Col, Card, Form, Table, Button, Badge, Spinner, Alert } from 'react-bootstrap';

export default function UserDashboard() {
  const token = localStorage.getItem('authToken');
  const [informations, setInformation] = useState(null);
  const [showSendModal, setShowSendModal] = useState(false);
  const [templates, setTemplates] = useState([]);
  const [recipients, setRecipients] = useState([]);
  const [selectedTemplate, setSelectedTemplate] = useState(null);
  const [selectedRecipients, setSelectedRecipients] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [numbers, setNumbers] = useState({});
  const [activities, setActivities] = useState([]);
  const [loading, setLoading] = useState({
    templates: false,
    recipients: false,
    sending: false,
    activities: false
  });
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);
  const navigate = useNavigate();

  // Logout handler
  const logoutHandler = () => {
    fetch(APIURL + "logout", {
      method: "POST",
      headers: {
        'Authorization': `Bearer ${token}`,
      },
    })
    .then((res) => res.json())
    .then((data) => {
      if (data.message) {
        localStorage.removeItem('authToken');
        navigate('/login');
      }
    })
    .catch(err => console.error('Logout error:', err));
  };

  // Fetch user profile
  useEffect(() => {
    fetch(APIURL + "profile", {
      method: "GET",
      headers: {
        'Authorization': `Bearer ${token}`,
      },
    })
    .then((res) => res.json())
    .then((data) => {
      if (data.information) {
        setInformation(data.information);
      }
    })
    .catch(err => console.error('Profile fetch error:', err));
  }, [token]);

  // Fetch stats and activities
  useEffect(() => {
    const fetchData = async () => {
      try {
        // Fetch stats
        const statsResponse = await fetch(APIURL + "count", {
          method: "GET",
          headers: {
            'Authorization': `Bearer ${token}`,
          },
        });
        const statsData = await statsResponse.json();
        setNumbers(statsData);

        // Fetch activities
        setLoading(prev => ({...prev, activities: true}));
        const activitiesResponse = await fetch(APIURL + "activities", {
          method: "GET",
          headers: {
            'Authorization': `Bearer ${token}`,
          },
        });
        const activitiesData = await activitiesResponse.json();
        setActivities(activitiesData.all_activities || []);
      } catch (err) {
        console.error('Fetch error:', err);
        setError('Failed to load data');
      } finally {
        setLoading(prev => ({...prev, activities: false}));
      }
    };

    fetchData();
  }, [token, success]); // Re-fetch when success changes (after sending emails)

  // Fetch templates
  const fetchTemplates = () => {
    setLoading(prev => ({...prev, templates: true}));
    fetch(APIURL + "templates", {
      method: "GET",
      headers: {
        'Authorization': `Bearer ${token}`,
      },
    })
    .then((res) => res.json())
    .then((data) => {
      setTemplates(data);
      setLoading(prev => ({...prev, templates: false}));
    })
    .catch(err => {
      console.error('Templates fetch error:', err);
      setError('Failed to load templates');
      setLoading(prev => ({...prev, templates: false}));
    });
  };

  // Fetch recipients
  const fetchRecipients = () => {
    setLoading(prev => ({...prev, recipients: true}));
    fetch(APIURL + "destinataires", {
      method: "GET",
      headers: {
        'Authorization': `Bearer ${token}`,
      },
    })
    .then((res) => res.json())
    .then((data) => {
      setRecipients(data.destinatiares || []);
      setLoading(prev => ({...prev, recipients: false}));
    })
    .catch(err => {
      console.error('Recipients fetch error:', err);
      setError('Failed to load recipients');
      setLoading(prev => ({...prev, recipients: false}));
    });
  };

  // Handle send click
  const handleSendClick = () => {
    setShowSendModal(true);
    fetchTemplates();
    setSelectedTemplate(null);
    setSelectedRecipients([]);
    setError(null);
    setSuccess(null);
  };

  // Handle template selection
  const handleTemplateSelect = (template) => {
    setSelectedTemplate(template);
    fetchRecipients();
  };

  // Handle recipient toggle
  const handleRecipientToggle = (recipientId) => {
    setSelectedRecipients(prev => 
      prev.includes(recipientId) 
        ? prev.filter(id => id !== recipientId) 
        : [...prev, recipientId]
    );
  };

  // Handle select all recipients
  const handleSelectAll = () => {
    if (selectedRecipients.length === recipients.length) {
      setSelectedRecipients([]);
    } else {
      setSelectedRecipients(recipients.map(r => r.id));
    }
  };

  // Filter recipients based on search term
  const filteredRecipients = recipients.filter(recipient => {
    const searchLower = searchTerm.toLowerCase();
    return (
      recipient.name.toLowerCase().includes(searchLower) ||
      recipient.email.toLowerCase().includes(searchLower)
    );
  });

  // Handle sending emails
  const handleSendEmails = () => {
    if (!selectedTemplate || selectedRecipients.length === 0) {
      setError('Please select a template and at least one recipient');
      return;
    }

    setLoading(prev => ({...prev, sending: true}));
    
    fetch(APIURL + "send", {
      method: "POST",
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        template_id: selectedTemplate.id,
        destinataire_ids: selectedRecipients
      })
    })
    .then(res => res.json())
    .then(data => {
      if (data.message) {
        setSuccess(data.message);
        setError(null);
      } else if (data.errors) {
        setError(Object.values(data.errors).join(', '));
      } else if (data.erreur) {
        setError(data.erreur);
      }
    })
    .catch(err => {
      console.error('Send error:', err);
      setError('Failed to send emails');
    })
    .finally(() => {
      setLoading(prev => ({...prev, sending: false}));
      setShowSendModal(false);
    });
  };

  // Get progress bar color based on percentage
  const getProgressBarColor = (percentage) => {
    return percentage >= 80 ? '#dc3545' : percentage >= 50 ? '#ffc107' : '#28a745';
  };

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

  // Stats configuration
  const stats = [
    {
      icon: <EnvelopeOpen weight="duotone" size={24} color="#28a745" />,
      title: "Total Emails Sent",
      value: numbers.sends || 0,
      progress: Math.min(100, (numbers.sends || 0) / (numbers.daily_limit || 100) * 100),
      change: `Daily: ${numbers.daily || 0}/${numbers.daily_limit || 100}`
    },
    {
      icon: <ChartLineUp weight="duotone" size={24} color={getProgressBarColor((numbers.rate || 0) * 100)} />,
      title: "Daily Usage Rate",
      value: `${Math.round((numbers.rate || 0) * 100)}%`,
      progress: (numbers.rate || 0) * 100,
      change: numbers.rate >= 0.8 ? "Limit approaching!" : "Good"
    },
    {
      icon: <ListChecks weight="duotone" size={24} color="#28a745" />,
      title: "Recipients",
      value: numbers.destinataires || 0,
      progress: 0,
      change: ""
    },
    {
      icon: <SquaresFour weight="duotone" size={24} color="#28a745" />,
      title: "Templates",
      value: numbers.templates || 0,
      progress: 0,
      change: ""
    }
  ];

  return (
    <div className="min-vh-100 p-3"
      style={{
        background: 'linear-gradient(135deg, #f0f9f0 0%, #ffffff 100%)'
      }}>
      
      {/* Header */}
      <motion.div 
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="d-flex justify-content-between align-items-center mb-5"
      >
        <motion.h1
          className="display-5 fw-bold"
          style={{ 
            color: '#28a745',
            textShadow: '0 2px 4px rgba(0,0,0,0.05)'
          }}
        >
          <span className="gradient-text">MultiMile</span>
        </motion.h1>
        <div className="d-flex gap-3">
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            className="btn btn-action rounded-pill px-4 shadow-sm"
            onClick={handleSendClick}
          >
            <Share className="me-2" size={18} />
            Send
          </motion.button>
          
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            className="btn btn-outline-secondary rounded-pill px-4 shadow-sm"
            onClick={logoutHandler}
          >
            <SignOut className="me-2" size={18} />
            Logout
          </motion.button>
        </div>
      </motion.div>

      {/* User Info */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.2 }}
        className="mb-5"
      >
        <Card className="border-0 bg-white shadow-card">
          <Card.Body className="d-flex align-items-center">
            <div className="bg-light-green rounded-circle p-3 me-3">
              <User size={32} weight="duotone" color="#28a745" />
            </div>
            <div>
              <h4 className="mb-1" style={{ color: '#218838' }}>
                {informations ? informations.name : "Welcome back"}
              </h4>
              <p className="text-muted mb-0">
                {informations ? informations.email : "Loading profile..."}
              </p>
            </div>
          </Card.Body>
        </Card>
      </motion.div>

      {/* Stats Cards */}
      <Container className="mb-5 px-0">
        <Row className="g-4">
          {stats.map((stat, index) => (
            <Col key={index} xs={12} md={6} lg={3}>
              <motion.div
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ 
                  duration: 0.5, 
                  delay: 0.3 + index * 0.15,
                  type: 'spring',
                  stiffness: 100
                }}
              >
                <Card className="h-100 border-0 bg-white shadow-card hover-card">
                  <Card.Body className="p-4">
                    <div className="d-flex justify-content-between align-items-start">
                      <div>
                        <p className="text-muted mb-2">{stat.title}</p>
                        <h3 className="mb-0" style={{ color: '#218838' }}>{stat.value}</h3>
                      </div>
                      <div className="bg-light-green rounded p-2">
                        {stat.icon}
                      </div>
                    </div>
                    <div className="mt-3">
                      <div className="progress" style={{ height: '6px' }}>
                        <div 
                          className="progress-bar" 
                          role="progressbar" 
                          style={{ 
                            width: `${stat.progress}%`,
                            backgroundColor: getProgressBarColor(stat.progress)
                          }}
                        ></div>
                      </div>
                      <small className="text-muted mt-1 d-block">{stat.change}</small>
                    </div>
                  </Card.Body>
                </Card>
              </motion.div>
            </Col>
          ))}
        </Row>
      </Container>

      {/* Main Content */}
      <Container className="mb-5 px-0">
        <Row className="g-4">
          <Col lg={8}>
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.6 }}
            >
              <Card className="border-0 bg-white shadow-card h-100">
                <Card.Body>
                  <div className="d-flex justify-content-between align-items-center mb-4">
                    <h5 className="mb-0" style={{ color: '#218838' }}>
                      Recent Activities
                    </h5>
                    <Link to="/activity" className="text-success small">
                      View all
                    </Link>
                  </div>
                  
                  {loading.activities ? (
                    <div className="text-center py-5">
                      <Spinner animation="border" variant="success" />
                    </div>
                  ) : activities.length === 0 ? (
                    <div className="text-center py-5">
                      <EnvelopeOpen size={48} weight="duotone" className="mb-3" color="#6c757d" />
                      <p className="text-muted">No activities yet</p>
                    </div>
                  ) : (
                    <div className="activity-list">
                      {activities.slice(0, 5).map((activity, index) => (
                        <motion.div
                          key={index}
                          initial={{ opacity: 0, x: -20 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ delay: 0.1 * index }}
                          className="activity-item mb-3 p-3 border rounded"
                        >
                          <div className="d-flex justify-content-between align-items-start">
                            <div>
                              <h6 className="mb-1">
                                {activity.template?.subject || 'No subject'}
                              </h6>
                              <p className="mb-1 small text-muted">
                                To: {activity.destinatiare?.name || 'Unknown'} ({activity.destinatiare?.email || 'No email'})
                              </p>
                              <small className="text-muted">
                                {formatDate(activity.created_at)}
                              </small>
                            </div>
                            <div className="text-success">
                              <CheckCircle size={20} weight="fill" />
                            </div>
                          </div>
                        </motion.div>
                      ))}
                    </div>
                  )}
                </Card.Body>
              </Card>
            </motion.div>
          </Col>
          
          <Col lg={4}>
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.7 }}
            >
              <Card className="border-0 bg-white shadow-card h-100">
                <Card.Body>
                  <h5 className="mb-4" style={{ color: '#218838' }}>
                    Resources
                  </h5>
                  <div className="d-grid gap-3">
                    <Link 
                      to="/templates" 
                      className="btn btn-outline-success d-flex align-items-center justify-content-between py-3"
                    >
                      <span>
                        <SquaresFour className="me-2" size={20} />
                        Templates
                      </span>
                    </Link>
                    <Link
                    to={"/destinataires"} 
                    className="btn btn-outline-success d-flex align-items-center justify-content-between py-3">
                      <span>
                        <UserList className="me-2" size={20} />
                        Recipients
                      </span>
                    </Link>
                  </div>
                </Card.Body>
              </Card>
            </motion.div>
          </Col>
        </Row>
      </Container>

      {/* Send Modal */}
      <AnimatePresence>
        {showSendModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="modal-backdrop show d-block"
            style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}
            onClick={() => setShowSendModal(false)}
          >
            <motion.div
              initial={{ y: 50, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: 50, opacity: 0 }}
              className="modal d-block"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="modal-dialog modal-dialog-centered modal-lg">
                <div className="modal-content border-0 shadow-lg">
                  <div className="modal-header border-0">
                    <h5 className="modal-title" style={{ color: '#218838' }}>
                      {selectedTemplate ? (
                        <button 
                          className="btn btn-sm btn-outline-secondary me-2"
                          onClick={() => {
                            setSelectedTemplate(null);
                            setSelectedRecipients([]);
                          }}
                        >
                          <ArrowLeft size={18} />
                        </button>
                      ) : null}
                      {selectedTemplate ? 'Select Recipients' : 'Select Template'}
                    </h5>
                    <button 
                      type="button" 
                      className="btn-close"
                      onClick={() => setShowSendModal(false)}
                    />
                  </div>
                  <div className="modal-body">
                    {error && (
                      <Alert variant="danger" className="mb-4">
                        {error.includes("Limite quotidienne") ? "Daily API limit exceeded" : 
                         error.includes("Erreur") ? "Error sending emails" : error}
                      </Alert>
                    )}
                    {success && (
                      <Alert variant="success" className="mb-4">
                        {success.includes("sended with succes") ? 
                         `Emails sent successfully to ${success.split(' ')[4]}` : success}
                      </Alert>
                    )}

                    {!selectedTemplate ? (
                      <div className="row g-4">
                        {loading.templates ? (
                          <div className="text-center py-5">
                            <Spinner animation="border" variant="success" />
                          </div>
                        ) : templates.length === 0 ? (
                          <div className="text-center py-5">
                            <p className="text-muted">No templates available</p>
                          </div>
                        ) : (
                          templates.map(template => (
                            <div key={template.id} className="col-md-6">
                              <motion.div whileHover={{ scale: 1.02 }}>
                                <Card 
                                  className="h-100 cursor-pointer hover-card"
                                  onClick={() => handleTemplateSelect(template)}
                                >
                                  <Card.Body>
                                    <h5 className="mb-2">{template.subject}</h5>
                                    <div 
                                      className="text-muted small template-preview"
                                      dangerouslySetInnerHTML={{ 
                                        __html: template.body.substring(0, 100) + (template.body.length > 100 ? '...' : '') 
                                      }}
                                    />
                                  </Card.Body>
                                </Card>
                              </motion.div>
                            </div>
                          ))
                        )}
                      </div>
                    ) : (
                      <>
                        <div className="mb-4">
                          <Card className="border-success">
                            <Card.Body>
                              <h6 className="text-success mb-2">Selected Template:</h6>
                              <h5>{selectedTemplate.subject}</h5>
                              <div className="small text-muted">
                                {selectedTemplate.body.substring(0, 150)}...
                              </div>
                            </Card.Body>
                          </Card>
                        </div>

                        <div className="mb-3">
                          <Form.Control
                            type="text"
                            placeholder="Search recipients..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                          />
                        </div>

                        {loading.recipients ? (
                          <div className="text-center py-5">
                            <Spinner animation="border" variant="success" />
                          </div>
                        ) : (
                          <>
                            <div className="mb-3">
                              <Button 
                                variant="outline-success" 
                                size="sm"
                                onClick={handleSelectAll}
                              >
                                {selectedRecipients.length === recipients.length ? 'Deselect All' : 'Select All'}
                              </Button>
                              <span className="ms-2 text-muted small">
                                {selectedRecipients.length} selected of {recipients.length}
                              </span>
                            </div>

                            <div className="table-responsive">
                              <Table hover>
                                <thead>
                                  <tr>
                                    <th style={{ width: '40px' }}></th>
                                    <th>Name</th>
                                    <th>Email</th>
                                  </tr>
                                </thead>
                                <tbody>
                                  {filteredRecipients.length === 0 ? (
                                    <tr>
                                      <td colSpan="3" className="text-center py-4 text-muted">
                                        No recipients found
                                      </td>
                                    </tr>
                                  ) : (
                                    filteredRecipients.map(recipient => (
                                      <tr 
                                        key={recipient.id} 
                                        className={selectedRecipients.includes(recipient.id) ? 'table-success' : ''}
                                      >
                                        <td>
                                          <Form.Check
                                            type="checkbox"
                                            checked={selectedRecipients.includes(recipient.id)}
                                            onChange={() => handleRecipientToggle(recipient.id)}
                                          />
                                        </td>
                                        <td>{recipient.name}</td>
                                        <td>{recipient.email}</td>
                                      </tr>
                                    ))
                                  )}
                                </tbody>
                              </Table>
                            </div>
                          </>
                        )}
                      </>
                    )}
                  </div>
                  <div className="modal-footer border-0">
                    <button 
                      className="btn btn-secondary" 
                      onClick={() => setShowSendModal(false)}
                    >
                      Cancel
                    </button>
                    {selectedTemplate && (
                      <button 
                        className="btn btn-success" 
                        onClick={handleSendEmails}
                        disabled={selectedRecipients.length === 0 || loading.sending}
                      >
                        {loading.sending ? (
                          <>
                            <Spinner as="span" animation="border" size="sm" className="me-2" />
                            Sending...
                          </>
                        ) : 'Send Emails'}
                        {selectedRecipients.length > 0 && (
                          <Badge bg="light" text="success" className="ms-2">
                            {selectedRecipients.length}
                          </Badge>
                        )}
                      </button>
                    )}
                  </div>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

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
          color: white;
        }
        .bg-light-green {
          background-color: rgba(40, 167, 69, 0.1);
        }
        .progress-bar {
          transition: width 0.6s ease;
        }
        .cursor-pointer {
          cursor: pointer;
        }
        .template-preview :global(p) {
          margin-bottom: 0;
        }
        .activity-item {
          transition: all 0.3s ease;
        }
        .activity-item:hover {
          background-color: rgba(40, 167, 69, 0.05);
          transform: translateX(5px);
        }
      `}</style>
    </div>
  );
}