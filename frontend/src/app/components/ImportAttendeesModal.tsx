import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, Upload, ChevronLeft, AlertCircle, Check } from 'lucide-react';
import { useTheme } from '../contexts/ThemeContext';
import { toast } from 'sonner';

interface ImportAttendeesModalProps {
  isOpen: boolean;
  onClose: () => void;
  onImport: (data: any[]) => void;
}

interface ParsedData {
  headers: string[];
  rows: string[][];
  totalRows: number;
}

interface FieldMapping {
  attendeeField: string;
  fileColumn: string;
  exampleValue: string;
}

// Attendee fields configuration
const ATTENDEE_FIELDS = [
  { key: 'email', label: 'Email', required: true },
  { key: 'firstName', label: 'First Name / Original Name', required: false },
  { key: 'lastName', label: 'Last Name', required: false },
  { key: 'phone', label: 'Phone Number', required: false },
  { key: 'location', label: 'Location', required: false },
  { key: 'source', label: 'Source', required: false },
  { key: 'tags', label: 'Tags', required: false },
  { key: 'gender', label: 'Gender', required: false },
];

export function ImportAttendeesModal({ isOpen, onClose, onImport }: ImportAttendeesModalProps) {
  const { theme } = useTheme();
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  // Step management
  const [currentStep, setCurrentStep] = useState<1 | 2 | 3>(1);
  
  // Upload states
  const [isDragging, setIsDragging] = useState(false);
  const [uploadedFile, setUploadedFile] = useState<File | null>(null);
  const [uploadError, setUploadError] = useState('');
  
  // Preview states
  const [parsedData, setParsedData] = useState<ParsedData | null>(null);
  const [selectedHeaderRow, setSelectedHeaderRow] = useState(1);
  const [headerRowInput, setHeaderRowInput] = useState('1');
  
  // Mapping states
  const [fieldMappings, setFieldMappings] = useState<FieldMapping[]>([]);
  const [mappingErrors, setMappingErrors] = useState<{ [key: string]: string }>({});
  
  // Reset modal state
  const resetModal = () => {
    setCurrentStep(1);
    setUploadedFile(null);
    setUploadError('');
    setParsedData(null);
    setSelectedHeaderRow(1);
    setHeaderRowInput('1');
    setFieldMappings([]);
    setMappingErrors({});
    setIsDragging(false);
  };
  
  // Handle close with confirmation
  const handleClose = () => {
    if (uploadedFile && currentStep > 1) {
      if (window.confirm('Are you sure? Unsaved changes will be lost.')) {
        resetModal();
        onClose();
      }
    } else {
      resetModal();
      onClose();
    }
  };
  
  // Parse CSV file
  const parseCSV = (text: string): string[][] => {
    const lines = text.split('\n');
    const result: string[][] = [];
    
    for (let line of lines) {
      if (!line.trim()) continue;
      
      // Simple CSV parser - handles quoted fields
      const row: string[] = [];
      let currentField = '';
      let insideQuotes = false;
      
      for (let i = 0; i < line.length; i++) {
        const char = line[i];
        
        if (char === '"') {
          insideQuotes = !insideQuotes;
        } else if (char === ',' && !insideQuotes) {
          row.push(currentField.trim());
          currentField = '';
        } else {
          currentField += char;
        }
      }
      row.push(currentField.trim());
      result.push(row);
    }
    
    return result;
  };
  
  // Handle file upload
  const handleFileUpload = async (file: File) => {
    setUploadError('');
    
    // Validate file size (10MB)
    if (file.size > 10 * 1024 * 1024) {
      setUploadError('File size exceeds 10MB limit.');
      return;
    }
    
    // Validate file type
    const validTypes = ['.csv', '.xlsx', 'text/csv', 'application/vnd.ms-excel', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'];
    const fileExtension = file.name.toLowerCase().substring(file.name.lastIndexOf('.'));
    
    if (!validTypes.includes(fileExtension) && !validTypes.includes(file.type)) {
      setUploadError('Unsupported file type. Please upload .csv or .xlsx.');
      return;
    }
    
    setUploadedFile(file);
    
    // Read and parse file
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const text = e.target?.result as string;
        const rows = parseCSV(text);
        
        if (rows.length === 0) {
          setUploadError('File is empty or invalid.');
          return;
        }
        
        // Take first 20 rows for preview, but store total count
        const previewRows = rows.slice(0, 20);
        const headers = rows[0]; // Default to first row as headers
        
        setParsedData({
          headers,
          rows: previewRows,
          totalRows: rows.length
        });
        
        // Auto-detect header row
        const firstRow = rows[0];
        const hasEmptyValues = firstRow.some(val => !val || val.trim() === '');
        
        if (hasEmptyValues) {
          toast.info('No header detected — please select header row manually.');
        }
        
        setCurrentStep(2);
      } catch (error) {
        setUploadError('Error parsing file. Please check the file format.');
      }
    };
    
    reader.readAsText(file);
  };
  
  // Drag and drop handlers
  const handleDragEnter = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(true);
  };
  
  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  };
  
  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
  };
  
  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
    
    const files = e.dataTransfer.files;
    if (files && files[0]) {
      handleFileUpload(files[0]);
    }
  };
  
  // Handle file input change
  const handleFileInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files && files[0]) {
      handleFileUpload(files[0]);
    }
  };
  
  // Handle header row selection
  const handleHeaderRowSelect = (rowIndex: number) => {
    setSelectedHeaderRow(rowIndex);
    setHeaderRowInput(String(rowIndex));
    
    if (parsedData) {
      const newHeaders = parsedData.rows[rowIndex - 1];
      setParsedData({
        ...parsedData,
        headers: newHeaders
      });
    }
  };
  
  // Handle header row input change
  const handleHeaderRowInputChange = (value: string) => {
    setHeaderRowInput(value);
    const rowNum = parseInt(value);
    
    if (!isNaN(rowNum) && rowNum > 0 && parsedData && rowNum <= parsedData.rows.length) {
      handleHeaderRowSelect(rowNum);
    }
  };
  
  // Move to mapping step
  const handleNextToMapping = () => {
    if (!parsedData) return;
    
    // Initialize field mappings with example values
    const initialMappings: FieldMapping[] = ATTENDEE_FIELDS.map(field => {
      // Try to auto-map common fields
      const headerIndex = parsedData.headers.findIndex(h => 
        h.toLowerCase().includes(field.key.toLowerCase()) ||
        (field.key === 'firstName' && h.toLowerCase().includes('name')) ||
        (field.key === 'phone' && (h.toLowerCase().includes('mobile') || h.toLowerCase().includes('contact')))
      );
      
      const fileColumn = headerIndex >= 0 ? parsedData.headers[headerIndex] : '';
      const exampleValue = headerIndex >= 0 && parsedData.rows[selectedHeaderRow] 
        ? parsedData.rows[selectedHeaderRow][headerIndex] || '' 
        : '';
      
      return {
        attendeeField: field.key,
        fileColumn,
        exampleValue
      };
    });
    
    setFieldMappings(initialMappings);
    setCurrentStep(3);
  };
  
  // Handle field mapping change
  const handleMappingChange = (attendeeField: string, fileColumn: string) => {
    setFieldMappings(prev => {
      const updated = prev.map(mapping => {
        if (mapping.attendeeField === attendeeField) {
          // Get example value from selected column
          const columnIndex = parsedData?.headers.indexOf(fileColumn) ?? -1;
          const exampleValue = columnIndex >= 0 && parsedData?.rows[selectedHeaderRow] 
            ? parsedData.rows[selectedHeaderRow][columnIndex] || '' 
            : '';
          
          return {
            ...mapping,
            fileColumn,
            exampleValue
          };
        }
        return mapping;
      });
      
      return updated;
    });
    
    // Clear error for this field
    setMappingErrors(prev => {
      const newErrors = { ...prev };
      delete newErrors[attendeeField];
      return newErrors;
    });
  };
  
  // Clear mapping
  const handleClearMapping = (attendeeField: string) => {
    setFieldMappings(prev => 
      prev.map(mapping => 
        mapping.attendeeField === attendeeField 
          ? { ...mapping, fileColumn: '', exampleValue: '' }
          : mapping
      )
    );
  };
  
  // Validate email column
  const validateEmailMapping = (): boolean => {
    const emailMapping = fieldMappings.find(m => m.attendeeField === 'email');
    
    if (!emailMapping || !emailMapping.fileColumn) {
      setMappingErrors({ email: 'Email field is required.' });
      return false;
    }
    
    // Simple email validation on example value
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (emailMapping.exampleValue && !emailRegex.test(emailMapping.exampleValue)) {
      setMappingErrors({ email: 'Please map a valid email column.' });
      return false;
    }
    
    return true;
  };
  
  // Check for duplicate mappings
  const checkDuplicateMappings = (): string[] => {
    const mapped = fieldMappings.filter(m => m.fileColumn);
    const columns = mapped.map(m => m.fileColumn);
    const duplicates = columns.filter((col, index) => columns.indexOf(col) !== index);
    return [...new Set(duplicates)];
  };
  
  // Handle import
  const handleImport = () => {
    // Validate
    if (!validateEmailMapping()) {
      toast.error('Please map the Email field correctly.');
      return;
    }
    
    const duplicates = checkDuplicateMappings();
    if (duplicates.length > 0) {
      toast.warning(`Same column mapped to multiple fields: ${duplicates.join(', ')}`);
    }
    
    // Mock import process
    toast.loading('Importing attendees...', { id: 'import' });
    
    setTimeout(() => {
      const importedCount = parsedData?.totalRows ? parsedData.totalRows - selectedHeaderRow : 0;
      const skippedCount = Math.floor(Math.random() * 5); // Mock some skipped
      
      toast.success(`Import completed — ${importedCount} attendees imported, ${skippedCount} skipped.`, { id: 'import' });
      
      // Call parent callback
      onImport(fieldMappings);
      
      // Reset and close
      resetModal();
      onClose();
    }, 2000);
  };
  
  if (!isOpen) return null;
  
  return (
    <div
      className="fixed inset-0 z-[10000] flex items-center justify-center"
      style={{ backgroundColor: 'rgba(0, 0, 0, 0.6)' }}
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          handleClose();
        }
      }}
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.95 }}
        className="mx-4 rounded-lg shadow-2xl overflow-hidden"
        style={{
          backgroundColor: theme === 'dark' ? '#1f2937' : 'white',
          maxWidth: '980px',
          minWidth: '720px',
          maxHeight: '90vh',
          display: 'flex',
          flexDirection: 'column'
        }}
      >
        {/* Header */}
        <div
          className="flex items-center justify-between px-6 py-4 border-b"
          style={{
            borderBottomColor: theme === 'dark' ? '#374151' : '#e5e7eb'
          }}
        >
          <h2
            style={{
              fontFamily: 'Inter, sans-serif',
              fontSize: '18px',
              fontWeight: 600,
              color: theme === 'dark' ? '#f1f5f9' : '#111827'
            }}
          >
            Import Attendees - Registered
          </h2>
          
          <button
            onClick={handleClose}
            className="p-2 rounded-lg transition-all duration-200 hover:bg-gray-100 dark:hover:bg-gray-700"
            style={{
              color: theme === 'dark' ? '#9ca3af' : '#6b7280'
            }}
          >
            <X size={20} />
          </button>
        </div>
        
        {/* Body */}
        <div className="flex-1 overflow-y-auto p-6">
          <AnimatePresence mode="wait">
            {/* Step 1: Upload */}
            {currentStep === 1 && (
              <motion.div
                key="step1"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="flex flex-col items-center justify-center"
                style={{ minHeight: '400px' }}
              >
                {/* Dropzone */}
                <div
                  onDragEnter={handleDragEnter}
                  onDragOver={handleDragOver}
                  onDragLeave={handleDragLeave}
                  onDrop={handleDrop}
                  className="flex flex-col items-center justify-center cursor-pointer transition-all duration-200"
                  style={{
                    width: '520px',
                    height: '200px',
                    border: `2px dashed ${isDragging ? '#C7D2FE' : '#E6E8EA'}`,
                    borderRadius: '6px',
                    backgroundColor: isDragging ? '#EEF2FF' : 'transparent'
                  }}
                  onClick={() => fileInputRef.current?.click()}
                >
                  <Upload 
                    size={48} 
                    style={{ 
                      color: theme === 'dark' ? '#9ca3af' : '#9ca3af',
                      marginBottom: '16px'
                    }} 
                  />
                  
                  <div style={{ textAlign: 'center' }}>
                    <span
                      style={{
                        fontFamily: 'Inter, sans-serif',
                        fontSize: '16px',
                        fontWeight: 500,
                        color: '#7C3AED',
                        cursor: 'pointer'
                      }}
                    >
                      Select a CSV file
                    </span>
                    <span
                      style={{
                        fontFamily: 'Inter, sans-serif',
                        fontSize: '16px',
                        fontWeight: 400,
                        color: theme === 'dark' ? '#9ca3af' : '#6b7280',
                        marginLeft: '6px'
                      }}
                    >
                      or drag and drop here
                    </span>
                  </div>
                  
                  <p
                    style={{
                      fontFamily: 'Inter, sans-serif',
                      fontSize: '12px',
                      fontWeight: 400,
                      color: theme === 'dark' ? '#9ca3af' : '#9ca3af',
                      marginTop: '8px'
                    }}
                  >
                    Supported: .csv, .xlsx
                  </p>
                </div>
                
                {/* Helper text */}
                <p
                  style={{
                    fontFamily: 'Inter, sans-serif',
                    fontSize: '13px',
                    fontWeight: 400,
                    color: theme === 'dark' ? '#9ca3af' : '#6b7280',
                    marginTop: '16px',
                    textAlign: 'center'
                  }}
                >
                  Max file size 10MB. First 20 rows shown for preview.
                </p>
                
                {/* Error message */}
                {uploadError && (
                  <div
                    className="flex items-center gap-2 mt-4 px-4 py-3 rounded-lg"
                    style={{
                      backgroundColor: theme === 'dark' ? '#7f1d1d' : '#fee2e2',
                      color: theme === 'dark' ? '#fca5a5' : '#dc2626'
                    }}
                  >
                    <AlertCircle size={18} />
                    <span style={{ fontFamily: 'Inter, sans-serif', fontSize: '14px' }}>
                      {uploadError}
                    </span>
                  </div>
                )}
                
                {/* Hidden file input */}
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".csv,.xlsx"
                  onChange={handleFileInputChange}
                  style={{ display: 'none' }}
                />
              </motion.div>
            )}
            
            {/* Step 2: Preview & Header Selection */}
            {currentStep === 2 && parsedData && (
              <motion.div
                key="step2"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
              >
                {/* Title */}
                <p
                  style={{
                    fontFamily: 'Inter, sans-serif',
                    fontSize: '12px',
                    fontWeight: 500,
                    color: theme === 'dark' ? '#9ca3af' : '#6b7280',
                    marginBottom: '8px'
                  }}
                >
                  File Preview (First 20 rows, {parsedData.headers.length} columns):
                </p>
                
                {/* Badge - showing X rows */}
                <div
                  className="inline-flex items-center gap-2 px-3 py-1.5 rounded-md mb-2"
                  style={{
                    backgroundColor: theme === 'dark' ? '#1e3a8a' : '#dbeafe',
                    color: theme === 'dark' ? '#93c5fd' : '#1e40af',
                    fontFamily: 'Inter, sans-serif',
                    fontSize: '12px',
                    fontWeight: 500
                  }}
                >
                  Showing first {parsedData.rows.length} rows of {parsedData.totalRows} rows
                </div>
                
                {/* Table Container */}
                <div
                  className="overflow-auto rounded-lg border"
                  style={{
                    height: '480px',
                    borderColor: theme === 'dark' ? '#374151' : '#e5e7eb',
                    backgroundColor: theme === 'dark' ? '#111827' : '#f8fafc'
                  }}
                >
                  <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                    <thead
                      style={{
                        position: 'sticky',
                        top: 0,
                        backgroundColor: theme === 'dark' ? '#1f2937' : '#f8fafc',
                        zIndex: 10
                      }}
                    >
                      <tr>
                        {/* Radio column header */}
                        <th
                          style={{
                            width: '60px',
                            padding: '12px',
                            textAlign: 'center',
                            fontFamily: 'Inter, sans-serif',
                            fontSize: '12px',
                            fontWeight: 600,
                            color: theme === 'dark' ? '#9ca3af' : '#6b7280',
                            borderBottom: `1px solid ${theme === 'dark' ? '#374151' : '#e5e7eb'}`,
                            position: 'sticky',
                            left: 0,
                            backgroundColor: theme === 'dark' ? '#1f2937' : '#f8fafc',
                            zIndex: 11
                          }}
                        >
                          #
                        </th>
                        
                        {/* Column headers */}
                        {parsedData.headers.map((header, index) => (
                          <th
                            key={index}
                            style={{
                              minWidth: '150px',
                              padding: '12px',
                              textAlign: 'left',
                              fontFamily: 'Inter, sans-serif',
                              fontSize: '12px',
                              fontWeight: 600,
                              color: theme === 'dark' ? '#f1f5f9' : '#374151',
                              borderBottom: `1px solid ${theme === 'dark' ? '#374151' : '#e5e7eb'}`
                            }}
                          >
                            {header || `COL ${index + 1}`}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    
                    <tbody>
                      {parsedData.rows.map((row, rowIndex) => {
                        const isSelected = selectedHeaderRow === rowIndex + 1;
                        
                        return (
                          <tr
                            key={rowIndex}
                            style={{
                              backgroundColor: isSelected 
                                ? '#EFF6FF' 
                                : rowIndex % 2 === 0 
                                  ? (theme === 'dark' ? '#111827' : 'white')
                                  : (theme === 'dark' ? '#1f2937' : '#f9fafb')
                            }}
                          >
                            {/* Radio button */}
                            <td
                              style={{
                                padding: '10px 12px',
                                textAlign: 'center',
                                borderBottom: `1px solid ${theme === 'dark' ? '#374151' : '#e5e7eb'}`,
                                position: 'sticky',
                                left: 0,
                                backgroundColor: isSelected 
                                  ? '#EFF6FF' 
                                  : rowIndex % 2 === 0 
                                    ? (theme === 'dark' ? '#111827' : 'white')
                                    : (theme === 'dark' ? '#1f2937' : '#f9fafb'),
                                zIndex: 9
                              }}
                            >
                              <input
                                type="radio"
                                name="headerRow"
                                checked={isSelected}
                                onChange={() => handleHeaderRowSelect(rowIndex + 1)}
                                style={{
                                  width: '16px',
                                  height: '16px',
                                  cursor: 'pointer',
                                  accentColor: '#1664FF'
                                }}
                              />
                            </td>
                            
                            {/* Row cells */}
                            {row.map((cell, cellIndex) => (
                              <td
                                key={cellIndex}
                                style={{
                                  padding: '10px 12px',
                                  fontFamily: 'Inter, sans-serif',
                                  fontSize: '13px',
                                  fontWeight: 400,
                                  color: theme === 'dark' ? '#e5e7eb' : '#374151',
                                  borderBottom: `1px solid ${theme === 'dark' ? '#374151' : '#e5e7eb'}`
                                }}
                              >
                                {cell}
                              </td>
                            ))}
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
                
                {/* Specify Header Row Input */}
                <div className="flex items-center gap-3 mt-4">
                  <label
                    style={{
                      fontFamily: 'Inter, sans-serif',
                      fontSize: '14px',
                      fontWeight: 600,
                      color: theme === 'dark' ? '#f1f5f9' : '#374151'
                    }}
                  >
                    Specify Header Row:
                  </label>
                  
                  <input
                    type="number"
                    min="1"
                    max={parsedData.rows.length}
                    value={headerRowInput}
                    onChange={(e) => handleHeaderRowInputChange(e.target.value)}
                    className="px-4 py-2 rounded-full border-2 transition-all duration-200"
                    style={{
                      width: '80px',
                      fontFamily: 'Inter, sans-serif',
                      fontSize: '14px',
                      backgroundColor: theme === 'dark' ? '#374151' : 'white',
                      color: theme === 'dark' ? '#f1f5f9' : '#111827',
                      borderColor: theme === 'dark' ? '#4b5563' : '#d1d5db',
                      outline: 'none',
                      textAlign: 'center'
                    }}
                  />
                </div>
                
                {/* Next Button */}
                <button
                  onClick={handleNextToMapping}
                  className="w-full mt-6 py-3 rounded-lg transition-all duration-200 hover:opacity-90"
                  style={{
                    backgroundColor: '#1664FF',
                    color: 'white',
                    fontFamily: 'Inter, sans-serif',
                    fontSize: '16px',
                    fontWeight: 500,
                    textAlign: 'center'
                  }}
                >
                  Next: Map Fields
                </button>
              </motion.div>
            )}
            
            {/* Step 3: Map Fields */}
            {currentStep === 3 && parsedData && (
              <motion.div
                key="step3"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
              >
                {/* Back button */}
                <button
                  onClick={() => setCurrentStep(2)}
                  className="flex items-center gap-2 mb-4 px-3 py-1.5 rounded-lg transition-all duration-200 hover:bg-gray-100 dark:hover:bg-gray-700"
                  style={{
                    color: theme === 'dark' ? '#9ca3af' : '#6b7280',
                    fontFamily: 'Inter, sans-serif',
                    fontSize: '14px',
                    fontWeight: 500
                  }}
                >
                  <ChevronLeft size={16} />
                  Back to Preview
                </button>
                
                {/* Mapping Grid */}
                <div className="space-y-4">
                  {ATTENDEE_FIELDS.map((field) => {
                    const mapping = fieldMappings.find(m => m.attendeeField === field.key);
                    const error = mappingErrors[field.key];
                    
                    return (
                      <div key={field.key}>
                        <div className="grid grid-cols-12 gap-4 items-start">
                          {/* Attendee Field Label */}
                          <div className="col-span-3">
                            <label
                              style={{
                                fontFamily: 'Inter, sans-serif',
                                fontSize: '14px',
                                fontWeight: 500,
                                color: theme === 'dark' ? '#f1f5f9' : '#374151',
                                display: 'flex',
                                alignItems: 'center',
                                height: '42px'
                              }}
                            >
                              {field.label}
                              {field.required && (
                                <span style={{ color: '#dc2626', marginLeft: '4px' }}>*</span>
                              )}
                            </label>
                          </div>
                          
                          {/* File Column Dropdown */}
                          <div className="col-span-5">
                            <div className="relative">
                              <select
                                value={mapping?.fileColumn || ''}
                                onChange={(e) => handleMappingChange(field.key, e.target.value)}
                                className="w-full px-4 py-2.5 rounded-lg border-2 transition-all duration-200 appearance-none"
                                style={{
                                  fontFamily: 'Inter, sans-serif',
                                  fontSize: '14px',
                                  backgroundColor: theme === 'dark' ? '#374151' : 'white',
                                  color: theme === 'dark' ? '#f1f5f9' : '#111827',
                                  borderColor: error 
                                    ? '#dc2626' 
                                    : (theme === 'dark' ? '#4b5563' : '#d1d5db'),
                                  outline: 'none',
                                  paddingRight: '36px'
                                }}
                              >
                                <option value="">Optional</option>
                                {parsedData.headers.map((header, index) => (
                                  <option key={index} value={header}>
                                    {header || `Column ${index + 1}`}
                                  </option>
                                ))}
                              </select>
                              
                              {/* Clear button */}
                              {mapping?.fileColumn && (
                                <button
                                  onClick={() => handleClearMapping(field.key)}
                                  className="absolute right-3 top-1/2 -translate-y-1/2 p-1 rounded hover:bg-gray-200 dark:hover:bg-gray-600 transition-all"
                                  style={{
                                    color: theme === 'dark' ? '#9ca3af' : '#6b7280'
                                  }}
                                >
                                  <X size={14} />
                                </button>
                              )}
                            </div>
                            
                            {/* Error message */}
                            {error && (
                              <p
                                style={{
                                  fontFamily: 'Inter, sans-serif',
                                  fontSize: '12px',
                                  fontWeight: 400,
                                  color: '#dc2626',
                                  marginTop: '4px'
                                }}
                              >
                                {error}
                              </p>
                            )}
                          </div>
                          
                          {/* Example Value */}
                          <div className="col-span-4">
                            <div
                              className="px-4 py-2.5 rounded-lg"
                              style={{
                                backgroundColor: theme === 'dark' ? '#1f2937' : '#f3f4f6',
                                fontFamily: 'Inter, sans-serif',
                                fontSize: '14px',
                                fontWeight: 400,
                                color: theme === 'dark' ? '#9ca3af' : '#6b7280',
                                overflow: 'hidden',
                                textOverflow: 'ellipsis',
                                whiteSpace: 'nowrap'
                              }}
                            >
                              {mapping?.exampleValue || '—'}
                            </div>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
                
                {/* Duplicate mapping warning */}
                {checkDuplicateMappings().length > 0 && (
                  <div
                    className="flex items-center gap-2 mt-4 px-4 py-3 rounded-lg"
                    style={{
                      backgroundColor: theme === 'dark' ? '#78350f' : '#fef3c7',
                      color: theme === 'dark' ? '#fde047' : '#92400e'
                    }}
                  >
                    <AlertCircle size={18} />
                    <span style={{ fontFamily: 'Inter, sans-serif', fontSize: '14px' }}>
                      Same column mapped to multiple fields: {checkDuplicateMappings().join(', ')}
                    </span>
                  </div>
                )}
                
                {/* Import Button */}
                <button
                  onClick={handleImport}
                  disabled={!fieldMappings.find(m => m.attendeeField === 'email')?.fileColumn}
                  className="w-full mt-6 py-3 rounded-lg transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed hover:opacity-90"
                  style={{
                    backgroundColor: '#1664FF',
                    color: 'white',
                    fontFamily: 'Inter, sans-serif',
                    fontSize: '16px',
                    fontWeight: 500,
                    textAlign: 'center'
                  }}
                >
                  Import Attendees
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </motion.div>
    </div>
  );
}