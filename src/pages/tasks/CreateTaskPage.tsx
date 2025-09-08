import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Box, Typography, Paper, Alert } from '@mui/material';
import { TaskPriority } from '../../models/Task';
import { useTaskStore } from '../../store/taskStore';
import TaskForm from '../../components/tasks/TaskForm';

const CreateTaskPage = () => {
  const navigate = useNavigate();
  const { createTask } = useTaskStore();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const initialValues = {
    title: '',
    description: '',
    dueDate: null,
    priority: TaskPriority.MEDIUM,
    categoryIds: [],
    reminderAt: null,
  };

  const handleSubmit = async (values: typeof initialValues) => {
    setIsSubmitting(true);
    setError(null);
    
    try {
      await createTask({
        title: values.title,
        description: values.description || undefined,
        dueDate: values.dueDate ? values.dueDate.toISOString() : undefined,
        priority: values.priority,
        categoryIds: values.categoryIds.length > 0 ? values.categoryIds : undefined,
        reminderAt: values.reminderAt ? values.reminderAt.toISOString() : undefined,
      });
      
      navigate('/tasks');
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to create task');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Typography variant="h4">Create New Task</Typography>
      </Box>

      {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}

      <Paper sx={{ p: 3 }}>
        <TaskForm
          initialValues={initialValues}
          onSubmit={handleSubmit}
          isSubmitting={isSubmitting}
        />
      </Paper>
    </Box>
  );
};

export default CreateTaskPage;