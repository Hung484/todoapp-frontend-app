import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  Box,
  Typography,
  Paper,
  Chip,
  Button,
  Grid,
  Alert,
  CircularProgress,
  Divider,
  IconButton,
} from '@mui/material';
import {
  Edit as EditIcon,
  Delete as DeleteIcon,
  CheckCircle as CheckCircleIcon,
  PlayArrow as PlayArrowIcon,
  Pause as PauseIcon,
  Cancel as CancelIcon,
  Flag as FlagIcon,
  CalendarToday as CalendarIcon,
  Alarm as AlarmIcon,
} from '@mui/icons-material';
import { format } from 'date-fns';
import { TaskPriority, TaskStatus } from '../../models/Task';
import { useTaskStore } from '../../store/taskStore';

const getPriorityColor = (priority: TaskPriority) => {
  switch (priority) {
    case TaskPriority.HIGH:
      return 'error';
    case TaskPriority.MEDIUM:
      return 'warning';
    case TaskPriority.LOW:
      return 'success';
    default:
      return 'default';
  }
};

const TaskDetailPage = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { currentTask, fetchTask, updateTask, deleteTask, clearCurrentTask } = useTaskStore();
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

  const handleStatusChange = async (status: TaskStatus) => {
    try {
      if (!id) throw new Error('Task ID is missing');
      await updateTask(Number(id), { status });
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to update task status');
    }
  };

  const handleEditTask = () => {
    navigate(`/tasks/${id}/edit`);
  };

  const handleDeleteTask = async () => {
    try {
      if (!id) throw new Error('Task ID is missing');
      await deleteTask(Number(id));
      navigate('/tasks');
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to delete task');
    }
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
      {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}

      {currentTask && (
        <>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
            <Typography variant="h4">{currentTask.title}</Typography>
            <Box>
              <IconButton color="primary" onClick={handleEditTask}>
                <EditIcon />
              </IconButton>
              <IconButton color="error" onClick={handleDeleteTask}>
                <DeleteIcon />
              </IconButton>
            </Box>
          </Box>

          <Paper sx={{ p: 3, mb: 3 }}>
            <Grid container spacing={3}>
              <Grid item xs={12}>
                <Box sx={{ display: 'flex', gap: 1, mb: 2 }}>
                  <Chip
                    label={currentTask.priority}
                    color={getPriorityColor(currentTask.priority) as any}
                  />
                  <Chip
                    label={currentTask.status}
                    variant="outlined"
                  />
                  {currentTask.dueDate && (
                    <Chip
                      icon={<CalendarIcon />}
                      label={`Due: ${format(new Date(currentTask.dueDate), 'MMM d, yyyy')}`}
                      variant="outlined"
                    />
                  )}
                  {currentTask.reminders?.length > 0 && (
                    <Chip
                      icon={<AlarmIcon />}
                      label={`Reminder: ${format(new Date(currentTask.reminders[0].remindAt), 'MMM d, yyyy HH:mm')}`}
                      variant="outlined"
                    />
                  )}
                </Box>
              </Grid>

              {currentTask.description && (
                <Grid item xs={12}>
                  <Typography variant="subtitle1">Description</Typography>
                  <Typography variant="body1" paragraph>
                    {currentTask.description}
                  </Typography>
                </Grid>
              )}

              {currentTask.categories && currentTask.categories.length > 0 && (
                <Grid item xs={12}>
                  <Typography variant="subtitle1">Categories</Typography>
                  <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap', mt: 1 }}>
                    {currentTask.categories.map((category) => (
                      <Chip key={category.id} label={category.name} variant="outlined" />
                    ))}
                  </Box>
                </Grid>
              )}

              <Grid item xs={12}>
                <Typography variant="subtitle1">Task Information</Typography>
                <Box sx={{ mt: 1 }}>
                  <Typography variant="body2">
                    Created: {format(new Date(currentTask.createdAt), 'MMM d, yyyy HH:mm')}
                  </Typography>
                  <Typography variant="body2">
                    Last Updated: {format(new Date(currentTask.updatedAt), 'MMM d, yyyy HH:mm')}
                  </Typography>
                  {currentTask.completedAt && (
                    <Typography variant="body2">
                      Completed: {format(new Date(currentTask.completedAt), 'MMM d, yyyy HH:mm')}
                    </Typography>
                  )}
                </Box>
              </Grid>

              <Grid item xs={12}>
                <Divider sx={{ my: 2 }} />
                <Typography variant="subtitle1">Update Task Status</Typography>
                <Box sx={{ display: 'flex', gap: 1, mt: 2 }}>
                  <Button
                    variant="outlined"
                    startIcon={<RadioButtonUncheckedIcon />}
                    onClick={() => handleStatusChange(TaskStatus.TODO)}
                    disabled={currentTask.status === TaskStatus.TODO}
                  >
                    To Do
                  </Button>
                  <Button
                    variant="outlined"
                    color="primary"
                    startIcon={<PlayArrowIcon />}
                    onClick={() => handleStatusChange(TaskStatus.IN_PROGRESS)}
                    disabled={currentTask.status === TaskStatus.IN_PROGRESS}
                  >
                    In Progress
                  </Button>
                  <Button
                    variant="outlined"
                    color="success"
                    startIcon={<CheckCircleIcon />}
                    onClick={() => handleStatusChange(TaskStatus.COMPLETED)}
                    disabled={currentTask.status === TaskStatus.COMPLETED}
                  >
                    Completed
                  </Button>
                  <Button
                    variant="outlined"
                    color="error"
                    startIcon={<CancelIcon />}
                    onClick={() => handleStatusChange(TaskStatus.CANCELLED)}
                    disabled={currentTask.status === TaskStatus.CANCELLED}
                  >
                    Cancelled
                  </Button>
                </Box>
              </Grid>
            </Grid>
          </Paper>
        </>
      )}
    </Box>
  );
};

export default TaskDetailPage;