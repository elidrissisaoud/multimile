import { useEffect, useState, useRef } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { Container, Row, Col, Card, Button, Modal, Form, Alert } from 'react-bootstrap';
import { PencilSimple, Trash, Eye, Plus } from "phosphor-react";
import Quill from 'quill';
import 'quill/dist/quill.snow.css';
import { APIURL } from "../data/dynamiqueData";

export default function Templates() {
    const [templates, setTemplates] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [showModal, setShowModal] = useState(false);
    const [showDeleteModal, setShowDeleteModal] = useState(false);
    const [showViewModal, setShowViewModal] = useState(false);
    const [currentTemplate, setCurrentTemplate] = useState(null);
    const [formData, setFormData] = useState({
        subject: '',
        body: ''
    });
    const [formErrors, setFormErrors] = useState({});
    const [alert, setAlert] = useState(null);
    const quillRef = useRef(null);
    const editorRef = useRef(null);

    const token = localStorage.getItem('authToken');

    useEffect(() => {
        fetchTemplates();
    }, []);

    // Initialiser Quill quand le modal s'ouvre
    useEffect(() => {
        if (showModal && editorRef.current && !quillRef.current) {
            const editorElement = editorRef.current;
            
            // Initialiser Quill
            const quill = new Quill(editorElement, {
                theme: 'snow',
                modules: {
                    toolbar: [
                        [{ 'header': [1, 2, 3, 4, 5, 6, false] }],
                        ['bold', 'italic', 'underline', 'strike'],
                        [{ 'list': 'ordered'}, { 'list': 'bullet' }],
                        [{ 'indent': '-1'}, { 'indent': '+1' }],
                        [{ 'align': [] }],
                        ['link', 'image'],
                        ['blockquote', 'code-block'],
                        [{ 'color': [] }, { 'background': [] }],
                        ['clean']
                    ]
                },
                formats: [
                    'header', 'bold', 'italic', 'underline', 'strike',
                    'list', 'bullet', 'indent', 'align', 'link', 'image',
                    'blockquote', 'code-block', 'color', 'background'
                ],
                placeholder: 'Write your email template here...'
            });
            
            // Définir le contenu initial si on édite un template existant
            if (currentTemplate) {
                quill.root.innerHTML = formData.body;
            }
            
            // Écouter les changements de contenu
            quill.on('text-change', () => {
                setFormData(prev => ({
                    ...prev,
                    body: quill.root.innerHTML
                }));
            });
            
            quillRef.current = quill;
        }
        
        // Nettoyer à la fermeture du modal
        return () => {
            if (!showModal && quillRef.current) {
                quillRef.current = null;
            }
        };
    }, [showModal, currentTemplate]);

    const fetchTemplates = () => {
        setLoading(true);
        fetch(APIURL + "templates", {
            method: "GET",
            headers: {
                'Authorization': `Bearer ${token}`,
            },
        })
        .then((res) => {
            if (!res.ok) throw new Error('Network response was not ok');
            return res.json();
        })
        .then((data) => {
            setTemplates(data);
            setLoading(false);
        })
        .catch(err => {
            console.error('Fetch error:', err);
            setError(err.message);
            setLoading(false);
        });
    };

    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: value
        }));
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        
        const url = currentTemplate ? 
            `${APIURL}templates/${currentTemplate.id}` : 
            `${APIURL}templates`;
            
        const method = currentTemplate ? 'PUT' : 'POST';

        fetch(url, {
            method: method,
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`,
            },
            body: JSON.stringify(formData)
        })
        .then(res => {
            if (!res.ok) throw res;
            return res.json();
        })
        .then(data => {
            setAlert({
                variant: 'success',
                message: currentTemplate ? 'Template updated successfully!' : 'Template created successfully!'
            });
            fetchTemplates();
            handleCloseModal();
        })
        .catch(async (err) => {
            try {
                const errorData = await err.json();
                if (errorData.errors) {
                    setFormErrors(errorData.errors);
                } else {
                    throw new Error('Failed to process request');
                }
            } catch (e) {
                setAlert({
                    variant: 'danger',
                    message: 'An error occurred. Please try again.'
                });
            }
        });
    };

    const handleEdit = (template) => {
        setCurrentTemplate(template);
        setFormData({
            subject: template.subject,
            body: template.body
        });
        setShowModal(true);
    };

    const handleView = (template) => {
        setCurrentTemplate(template);
        setShowViewModal(true);
    };

    const handleDelete = (template) => {
        setCurrentTemplate(template);
        setShowDeleteModal(true);
    };

    const confirmDelete = () => {
        fetch(`${APIURL}templates/${currentTemplate.id}`, {
            method: 'DELETE',
            headers: {
                'Authorization': `Bearer ${token}`,
            },
        })
        .then(res => {
            if (!res.ok) throw new Error('Delete failed');
            return res.json();
        })
        .then(() => {
            setAlert({
                variant: 'success',
                message: 'Template deleted successfully!'
            });
            fetchTemplates();
            setShowDeleteModal(false);
        })
        .catch(err => {
            setAlert({
                variant: 'danger',
                message: 'Failed to delete template'
            });
            console.error('Delete error:', err);
        });
    };

    const handleAddNew = () => {
        setCurrentTemplate(null);
        setFormData({
            subject: '',
            body: ''
        });
        setFormErrors({});
        setShowModal(true);
    };

    const handleCloseModal = () => {
        setShowModal(false);
        setShowViewModal(false);
        setCurrentTemplate(null);
        setFormErrors({});
        quillRef.current = null;
    };

    return (
        <div className="min-vh-100 p-4"
            style={{
                background: 'linear-gradient(135deg, #f0f9f0 0%, #ffffff 100%)'
            }}>
            
            {alert && (
                <motion.div
                    initial={{ opacity: 0, y: -20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.3 }}
                    className="position-fixed top-0 start-50 translate-middle-x mt-3 z-3"
                    style={{ width: '100%', maxWidth: '600px' }}
                >
                    <Alert 
                        variant={alert.variant} 
                        onClose={() => setAlert(null)} 
                        dismissible
                        className="shadow"
                    >
                        {alert.message}
                    </Alert>
                </motion.div>
            )}

            <Container>
                <motion.div 
                    initial={{ opacity: 0, y: -20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5 }}
                    className="d-flex justify-content-between align-items-center mb-4"
                >
                    <motion.h2 
                        className="fw-bold mb-0"
                        style={{ color: '#28a745' }}
                    >
                        Email Templates
                    </motion.h2>
                    <motion.div whileHover={{ scale: 1.05 }}>
                        <Button 
                            variant="success" 
                            onClick={handleAddNew}
                            className="d-flex align-items-center gap-2"
                        >
                            <Plus size={20} />
                            New Template
                        </Button>
                    </motion.div>
                </motion.div>

                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ duration: 0.5, delay: 0.2 }}
                >
                    <Link 
                        to="/dashboard" 
                        className="text-decoration-none d-inline-flex align-items-center mb-4"
                        style={{ color: '#28a745' }}
                    >
                        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" viewBox="0 0 16 16">
                            <path fillRule="evenodd" d="M15 8a.5.5 0 0 0-.5-.5H2.707l3.147-3.146a.5.5 0 1 0-.708-.708l-4 4a.5.5 0 0 0 0 .708l4 4a.5.5 0 0 0 .708-.708L2.707 8.5H14.5A.5.5 0 0 0 15 8z"/>
                        </svg>
                        <span className="ms-2">Back to Dashboard</span>
                    </Link>
                </motion.div>

                {loading ? (
                    <div className="text-center py-5">
                        <div className="spinner-border text-success" role="status">
                            <span className="visually-hidden">Loading...</span>
                        </div>
                    </div>
                ) : error ? (
                    <Alert variant="danger" className="text-center">
                        {error}
                    </Alert>
                ) : templates.length === 0 ? (
                    <motion.div 
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ duration: 0.5 }}
                        className="text-center py-5"
                    >
                        <Card className="border-0 shadow-sm">
                            <Card.Body className="py-5">
                                <h4 className="text-muted">No templates found</h4>
                                <p className="text-muted mb-4">Create your first template to get started</p>
                                <Button variant="success" onClick={handleAddNew}>
                                    Create Template
                                </Button>
                            </Card.Body>
                        </Card>
                    </motion.div>
                ) : (
                    <Row className="g-4">
                        {templates.map((template, index) => (
                            <Col key={template.id} xs={12} md={6} lg={4}>
                                <motion.div
                                    initial={{ opacity: 0, y: 30 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{ 
                                        duration: 0.5, 
                                        delay: index * 0.1,
                                        type: 'spring',
                                        stiffness: 100
                                    }}
                                >
                                    <Card className="h-100 border-0 bg-white shadow-card hover-card">
                                        <Card.Body className="p-4 d-flex flex-column">
                                            <Card.Title className="fs-5 fw-semibold mb-3" style={{ color: '#218838' }}>
                                                {template.subject}
                                            </Card.Title>
                                            <div 
                                                className="text-secondary mb-3 flex-grow-1 template-preview"
                                                dangerouslySetInnerHTML={{ __html: template.body.substring(0, 150) + (template.body.length > 150 ? '...' : '') }}
                                            />
                                            <div className="d-flex justify-content-end gap-2">
                                                <Button 
                                                    variant="outline-primary" 
                                                    size="sm" 
                                                    onClick={() => handleView(template)}
                                                    className="d-flex align-items-center gap-1"
                                                >
                                                    <Eye size={16} />
                                                    View
                                                </Button>
                                                <Button 
                                                    variant="outline-success" 
                                                    size="sm" 
                                                    onClick={() => handleEdit(template)}
                                                    className="d-flex align-items-center gap-1"
                                                >
                                                    <PencilSimple size={16} />
                                                    Edit
                                                </Button>
                                                <Button 
                                                    variant="outline-danger" 
                                                    size="sm" 
                                                    onClick={() => handleDelete(template)}
                                                    className="d-flex align-items-center gap-1"
                                                >
                                                    <Trash size={16} />
                                                    Delete
                                                </Button>
                                            </div>
                                        </Card.Body>
                                    </Card>
                                </motion.div>
                            </Col>
                        ))}
                    </Row>
                )}
            </Container>

            {/* Add/Edit Modal */}
            <Modal show={showModal} onHide={handleCloseModal} size="lg" centered>
                <Modal.Header closeButton>
                    <Modal.Title>{currentTemplate ? 'Edit Template' : 'Create New Template'}</Modal.Title>
                </Modal.Header>
                <Form onSubmit={handleSubmit}>
                    <Modal.Body>
                        <Form.Group className="mb-3">
                            <Form.Label>Subject</Form.Label>
                            <Form.Control
                                type="text"
                                name="subject"
                                value={formData.subject}
                                onChange={handleInputChange}
                                isInvalid={!!formErrors.subject}
                                placeholder="Enter email subject"
                            />
                            <Form.Control.Feedback type="invalid">
                                {formErrors.subject}
                            </Form.Control.Feedback>
                        </Form.Group>
                        <Form.Group className="mb-3">
                            <Form.Label>Body</Form.Label>
                            <div 
                                ref={editorRef} 
                                style={{ height: '300px' }}
                            />
                            {formErrors.body && (
                                <div className="invalid-feedback d-block">
                                    {formErrors.body}
                                </div>
                            )}
                        </Form.Group>
                    </Modal.Body>
                    <Modal.Footer>
                        <Button variant="secondary" onClick={handleCloseModal}>
                            Cancel
                        </Button>
                        <Button variant="success" type="submit">
                            {currentTemplate ? 'Update' : 'Create'}
                        </Button>
                    </Modal.Footer>
                </Form>
            </Modal>

            {/* View Modal */}
            <Modal show={showViewModal} onHide={handleCloseModal} size="lg" centered>
                <Modal.Header closeButton>
                    <Modal.Title>{currentTemplate?.subject}</Modal.Title>
                </Modal.Header>
                <Modal.Body>
                    <div 
                        className="template-content ql-editor"
                        dangerouslySetInnerHTML={{ __html: currentTemplate?.body }}
                    />
                </Modal.Body>
                <Modal.Footer>
                    <Button variant="secondary" onClick={handleCloseModal}>
                        Close
                    </Button>
                </Modal.Footer>
            </Modal>

            {/* Delete Confirmation Modal */}
            <Modal show={showDeleteModal} onHide={() => setShowDeleteModal(false)} centered>
                <Modal.Header closeButton>
                    <Modal.Title>Confirm Deletion</Modal.Title>
                </Modal.Header>
                <Modal.Body>
                    Are you sure you want to delete the template "{currentTemplate?.subject}"? This action cannot be undone.
                </Modal.Body>
                <Modal.Footer>
                    <Button variant="secondary" onClick={() => setShowDeleteModal(false)}>
                        Cancel
                    </Button>
                    <Button variant="danger" onClick={confirmDelete}>
                        Delete
                    </Button>
                </Modal.Footer>
            </Modal>

            {/* Custom styles */}
            <style jsx>{`
                .shadow-card {
                    box-shadow: 0 4px 20px rgba(40, 167, 69, 0.08);
                    transition: all 0.3s cubic-bezier(0.25, 0.8, 0.25, 1);
                }
                .hover-card:hover {
                    transform: translateY(-5px);
                    box-shadow: 0 8px 25px rgba(40, 167, 69, 0.12);
                }
                .template-preview :global(p) {
                    margin-bottom: 0.5rem;
                }
                .template-preview :global(ul),
                .template-preview :global(ol) {
                    padding-left: 1.5rem;
                    margin-bottom: 0.5rem;
                }
                .template-content :global(img) {
                    max-width: 100%;
                    height: auto;
                }
            `}</style>
        </div>
    );
}