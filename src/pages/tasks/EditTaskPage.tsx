import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Box, Typography, Paper, Alert, CircularProgress } from '@mui/material';
import { TaskPriority } from '../../models/Task';
import { useTaskStore } from '../../store/taskStore';
import TaskForm from '../../components/tasks/TaskForm';

const EditTaskPage = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { currentTask, fetchTask, updateTask, clearCurrentTask } = useTaskStore();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const loadTask = async () => {
      setIsLoading(true);
      try {
        if (id) {
          await fetchTask(Number(id));
        }
      } catch (err: any) {
        setError(err.response?.data?.message || 'Failed to load task');
      } finally {
        setIsLoading(false);
      }
    };

    loadTask();

    // Cleanup function
    return () => {
      clearCurrentTask();
    };
  }, [id, fetchTask, clearCurrentTask]);

  const handleSubmit = async (values: any) => {
    setIsSubmitting(true);
    setError(null);
    
    try {
      if (!id) throw new Error('Task ID is missing');

      await updateTask(Number(id), {
        title: values.title,
        description: values.description || undefined,
        dueDate: values.dueDate ? values.dueDate.toISOString() : undefined,
        priority: values.priority,
        categoryIds: values.categoryIds.length > 0 ? values.categoryIds : undefined,
        reminderAt: values.reminderAt ? values.reminderAt.toISOString() : undefined,
      });
      
      navigate('/tasks');
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to update task');
    } finally {
      setIsSubmitting(false);
    }
  };

  const getInitialValues = () => {
    if (!currentTask) {
      return {
        title: '',
        description: '',
        dueDate: null,
        priority: TaskPriority.MEDIUM,
        categoryIds: [],
        reminderAt: null,
      };
    }

    return {
      title: currentTask.title,
      description: currentTask.description || '',
      dueDate: currentTask.dueDate ? new Date(currentTask.dueDate) : null,
      priority: currentTask.priority,
      categoryIds: currentTask.categories?.map(c => c.id) || [],
      reminderAt: currentTask.reminders?.length ? new Date(currentTask.reminders[0].remindAt) : null,
    };
  };

  if (isLoading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '50vh' }}>
        <CircularProgress />
      </Box>
    );
  }

  if (!currentTask && !isLoading) {
    return (
      <Box>
        <Alert severity="error">Task not found</Alert>
      </Box>
    );
  }

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Typography variant="h4">Edit Task</Typography>
      </Box>

      {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}

      <Paper sx={{ p: 3 }}>
        <TaskForm
          initialValues={getInitialValues()}
          onSubmit={handleSubmit}
          isSubmitting={isSubmitting}
        />
      </Paper>
    </Box>
  );
};

export default EditTaskPage;