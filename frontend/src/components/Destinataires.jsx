import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { 
  Container, 
  Row, 
  Col, 
  Card, 
  Button, 
  Modal, 
  Form, 
  Alert, 
  Table,
  Pagination,
  InputGroup,
  FormControl,
  Dropdown,
  Badge
} from 'react-bootstrap';
import { PencilSimple, Trash, Eye, Plus, Upload, Funnel, CheckCircle, XCircle } from "phosphor-react";
import { APIURL } from "../data/dynamiqueData";

export default function Recipients() {
    const [recipients, setRecipients] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [showModal, setShowModal] = useState(false);
    const [showDeleteModal, setShowDeleteModal] = useState(false);
    const [showViewModal, setShowViewModal] = useState(false);
    const [currentRecipient, setCurrentRecipient] = useState(null);
    const [formData, setFormData] = useState({
        name: '',
        email: ''
    });
    const [formErrors, setFormErrors] = useState({});
    const [alert, setAlert] = useState(null);
    const [searchTerm, setSearchTerm] = useState('');
    const [currentPage, setCurrentPage] = useState(1);
    const [itemsPerPage] = useState(10);
    const [importFile, setImportFile] = useState(null);
    const [importErrors, setImportErrors] = useState([]);
    const [importSuccess, setImportSuccess] = useState(0);

    const token = localStorage.getItem('authToken');

    useEffect(() => {
        fetchRecipients();
    }, []);

    const fetchRecipients = () => {
        setLoading(true);
        fetch(APIURL + "destinataires", {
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
            setRecipients(data.destinatiares);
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
        
        const url = currentRecipient ? 
            `${APIURL}destinataires/${currentRecipient.id}` : 
            `${APIURL}destinataires`;
            
        const method = currentRecipient ? 'PUT' : 'POST';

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
                message: currentRecipient ? 'Recipient updated successfully!' : 'Recipient created successfully!'
            });
            fetchRecipients();
            handleCloseModal();
        })
        .catch(async (err) => {
            try {
                const errorData = await err.json();
                if (errorData.errors) {
                    setFormErrors(errorData.errors);
                } else {
                    throw new Error(errorData.message || 'Failed to process request');
                }
            } catch (e) {
                setAlert({
                    variant: 'danger',
                    message: 'An error occurred. Please try again.'
                });
            }
        });
    };

    const handleEdit = (recipient) => {
        setCurrentRecipient(recipient);
        setFormData({
            name: recipient.name,
            email: recipient.email
        });
        setShowModal(true);
    };

    const handleView = (recipient) => {
        setCurrentRecipient(recipient);
        setShowViewModal(true);
    };

    const handleDelete = (recipient) => {
        setCurrentRecipient(recipient);
        setShowDeleteModal(true);
    };

    const confirmDelete = () => {
    fetch(`${APIURL}destinataires/${currentRecipient.id}`, {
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
            message: 'Recipient deleted successfully!'
        });
        // Mettre à jour l'état local au lieu de recharger tous les destinataires
        setRecipients(prevRecipients => 
            prevRecipients.filter(r => r.id !== currentRecipient.id)
        );
        setShowDeleteModal(false);
    })
    .catch(err => {
        setAlert({
            variant: 'danger',
            message: 'Failed to delete recipient'
        });
            console.error('Delete error:', err);
        });
    };

    const handleAddNew = () => {
        setCurrentRecipient(null);
        setFormData({
            name: '',
            email: ''
        });
        setFormErrors({});
        setShowModal(true);
    };

    const handleCloseModal = () => {
        setShowModal(false);
        setShowViewModal(false);
        setCurrentRecipient(null);
        setFormErrors({});
    };

    const handleFileChange = (e) => {
        setImportFile(e.target.files[0]);
    };

    const handleImportSubmit = (e) => {
        e.preventDefault();
        if (!importFile) return;

        const formData = new FormData();
        formData.append('excel_file', importFile);

        fetch(`${APIURL}destinatairesbyexcel`, {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${token}`,
            },
            body: formData
        })
        .then(res => res.json())
        .then(data => {
            if (data.errors && data.errors.length > 0) {
                setImportErrors(data.errors);
                setImportSuccess(data.success);
            } else {
                setAlert({
                    variant: 'success',
                    message: `Import successful! ${data.success} recipients added.`
                });
                fetchRecipients();
                setImportFile(null);
                setImportErrors([]);
            }
        })
        .catch(err => {
            setAlert({
                variant: 'danger',
                message: 'Error while importing file'
            });
            console.error('Import error:', err);
        });
    };

    // Filter recipients based on search term
    const filteredRecipients = recipients.filter(recipient => {
        return (
            recipient.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
            recipient.email.toLowerCase().includes(searchTerm.toLowerCase())
        );
    });

    // Pagination logic
    const indexOfLastItem = currentPage * itemsPerPage;
    const indexOfFirstItem = indexOfLastItem - itemsPerPage;
    const currentItems = filteredRecipients.slice(indexOfFirstItem, indexOfLastItem);
    const totalPages = Math.ceil(filteredRecipients.length / itemsPerPage);

    const paginate = (pageNumber) => setCurrentPage(pageNumber);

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
                        Recipients Management
                    </motion.h2>
                    <div className="d-flex gap-2">
                        <motion.div whileHover={{ scale: 1.05 }}>
                            <Button 
                                variant="primary" 
                                onClick={handleAddNew}
                                className="d-flex align-items-center gap-2"
                            >
                                <Plus size={20} />
                                Add New
                            </Button>
                        </motion.div>
                        <Dropdown>
                            <Dropdown.Toggle variant="success" className="d-flex align-items-center gap-2">
                                <Upload size={20} />
                                Import
                            </Dropdown.Toggle>
                            <Dropdown.Menu className="p-3" style={{ width: '300px' }}>
                                <Form onSubmit={handleImportSubmit}>
                                    <Form.Group controlId="formFile" className="mb-3">
                                        <Form.Label>Import from Excel</Form.Label>
                                        <Form.Control 
                                            type="file" 
                                            accept=".xlsx,.xls,.csv" 
                                            onChange={handleFileChange} 
                                        />
                                    </Form.Group>
                                    <Button variant="primary" type="submit" disabled={!importFile}>
                                        Import
                                    </Button>
                                </Form>
                                {importErrors.length > 0 && (
                                    <div className="mt-3">
                                        <small className="text-danger">
                                            {importSuccess} successful, {importErrors.length} errors
                                        </small>
                                        <div className="mt-2" style={{ maxHeight: '150px', overflowY: 'auto' }}>
                                            {importErrors.map((error, index) => (
                                                <div key={index} className="mb-1">
                                                    <small className="d-block text-danger">
                                                        Line {error.line}: {Object.values(error.errors)[0]}
                                                    </small>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                )}
                            </Dropdown.Menu>
                        </Dropdown>
                    </div>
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

                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ duration: 0.5, delay: 0.3 }}
                    className="mb-4"
                >
                    <Card className="border-0 shadow-sm">
                        <Card.Body className="p-3">
                            <Row className="align-items-center">
                                <Col md={6} className="mb-2 mb-md-0">
                                    <InputGroup>
                                        <InputGroup.Text>
                                            <Funnel size={16} />
                                        </InputGroup.Text>
                                        <FormControl
                                            placeholder="Search by name or email..."
                                            value={searchTerm}
                                            onChange={(e) => {
                                                setSearchTerm(e.target.value);
                                                setCurrentPage(1);
                                            }}
                                        />
                                    </InputGroup>
                                </Col>
                                <Col md={6} className="text-md-end">
                                    <small className="text-muted">
                                        {filteredRecipients.length} recipients found
                                    </small>
                                </Col>
                            </Row>
                        </Card.Body>
                    </Card>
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
                ) : recipients.length === 0 ? (
                    <motion.div 
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ duration: 0.5 }}
                        className="text-center py-5"
                    >
                        <Card className="border-0 shadow-sm">
                            <Card.Body className="py-5">
                                <h4 className="text-muted">No recipients found</h4>
                                <p className="text-muted mb-4">Add your first recipient to get started</p>
                                <Button variant="success" onClick={handleAddNew}>
                                    Add Recipient
                                </Button>
                            </Card.Body>
                        </Card>
                    </motion.div>
                ) : (
                    <>
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            transition={{ duration: 0.5, delay: 0.4 }}
                        >
                            <Card className="border-0 shadow-sm">
                                <div className="table-responsive">
                                    <Table hover className="mb-0">
                                        <thead>
                                            <tr>
                                                <th>Name</th>
                                                <th>Email</th>
                                                <th className="text-end">Actions</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {currentItems.map((recipient) => (
                                                <tr key={recipient.id}>
                                                    <td>{recipient.name}</td>
                                                    <td>{recipient.email}</td>
                                                    <td className="text-end">
                                                        <Button 
                                                            variant="outline-primary" 
                                                            size="sm" 
                                                            onClick={() => handleView(recipient)}
                                                            className="me-1"
                                                        >
                                                            <Eye size={16} />
                                                        </Button>
                                                        <Button 
                                                            variant="outline-success" 
                                                            size="sm" 
                                                            onClick={() => handleEdit(recipient)}
                                                            className="me-1"
                                                        >
                                                            <PencilSimple size={16} />
                                                        </Button>
                                                        <Button 
                                                            variant="outline-danger" 
                                                            size="sm" 
                                                            onClick={() => handleDelete(recipient)}
                                                        >
                                                            <Trash size={16} />
                                                        </Button>
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </Table>
                                </div>
                            </Card>
                        </motion.div>

                        {totalPages > 1 && (
                            <motion.div
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                transition={{ duration: 0.5, delay: 0.5 }}
                                className="mt-3 d-flex justify-content-center"
                            >
                                <Pagination>
                                    <Pagination.Prev 
                                        onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                                        disabled={currentPage === 1}
                                    />
                                    {Array.from({ length: totalPages }, (_, i) => i + 1).map(number => (
                                        <Pagination.Item
                                            key={number}
                                            active={number === currentPage}
                                            onClick={() => paginate(number)}
                                        >
                                            {number}
                                        </Pagination.Item>
                                    ))}
                                    <Pagination.Next 
                                        onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
                                        disabled={currentPage === totalPages}
                                    />
                                </Pagination>
                            </motion.div>
                        )}
                    </>
                )}
            </Container>

            {/* Add/Edit Modal */}
            <Modal show={showModal} onHide={handleCloseModal} centered>
                <Modal.Header closeButton>
                    <Modal.Title>{currentRecipient ? 'Edit Recipient' : 'Add New Recipient'}</Modal.Title>
                </Modal.Header>
                <Form onSubmit={handleSubmit}>
                    <Modal.Body>
                        <Form.Group className="mb-3">
                            <Form.Label>Name</Form.Label>
                            <Form.Control
                                type="text"
                                name="name"
                                value={formData.name}
                                onChange={handleInputChange}
                                isInvalid={!!formErrors.name}
                            />
                            <Form.Control.Feedback type="invalid">
                                {formErrors.name}
                            </Form.Control.Feedback>
                        </Form.Group>
                        <Form.Group className="mb-3">
                            <Form.Label>Email</Form.Label>
                            <Form.Control
                                type="email"
                                name="email"
                                value={formData.email}
                                onChange={handleInputChange}
                                isInvalid={!!formErrors.email}
                            />
                            <Form.Control.Feedback type="invalid">
                                {formErrors.email}
                            </Form.Control.Feedback>
                        </Form.Group>
                    </Modal.Body>
                    <Modal.Footer>
                        <Button variant="secondary" onClick={handleCloseModal}>
                            Cancel
                        </Button>
                        <Button variant="success" type="submit">
                            {currentRecipient ? 'Update' : 'Create'}
                        </Button>
                    </Modal.Footer>
                </Form>
            </Modal>

            {/* View Modal */}
            <Modal show={showViewModal} onHide={handleCloseModal} centered>
                <Modal.Header closeButton>
                    <Modal.Title>Recipient Details</Modal.Title>
                </Modal.Header>
                <Modal.Body>
                    <div className="mb-3">
                        <h6>Name</h6>
                        <p>{currentRecipient?.name}</p>
                    </div>
                    <div className="mb-3">
                        <h6>Email</h6>
                        <p>{currentRecipient?.email}</p>
                    </div>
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
                    Are you sure you want to delete recipient "{currentRecipient?.name}"? This action cannot be undone.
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
            `}</style>
        </div>
    );
}