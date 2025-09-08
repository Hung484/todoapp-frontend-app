import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Box,
  Typography,
  Grid,
  Paper,
  Button,
  CircularProgress,
  Alert,
  Card,
  CardContent,
  CardActions,
} from '@mui/material';
import {
  Add as AddIcon,
  ViewList as ViewListIcon,
  Assignment as AssignmentIcon,
  CheckCircle as CheckCircleIcon,
  Pending as PendingIcon,
  Cancel as CancelIcon,
} from '@mui/icons-material';
import { TaskStatus } from '../../models/Task';
import { useTaskStore } from '../../store/taskStore';
import { useCategoryStore } from '../../store/categoryStore';

const DashboardPage = () => {
  const navigate = useNavigate();
  const { tasks, isLoading, error, fetchTasks } = useTaskStore();
  const { categories, fetchCategories } = useCategoryStore();

  useEffect(() => {
    fetchTasks();
    fetchCategories();
  }, [fetchTasks, fetchCategories]);

  const handleCreateTask = () => {
    navigate('/tasks/create');
  };

  const handleViewAllTasks = () => {
    navigate('/tasks');
  };

  // Calculate task statistics
  const totalTasks = tasks.length;
  const todoTasks = tasks.filter((task) => task.status === TaskStatus.TODO).length;
  const inProgressTasks = tasks.filter((task) => task.status === TaskStatus.IN_PROGRESS).length;
  const completedTasks = tasks.filter((task) => task.status === TaskStatus.COMPLETED).length;
  const cancelledTasks = tasks.filter((task) => task.status === TaskStatus.CANCELLED).length;

  // Get recent tasks (5 most recent)
  const recentTasks = [...tasks]
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
    .slice(0, 5);

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Typography variant="h4">Dashboard</Typography>
        <Box>
          <Button
            variant="contained"
            color="primary"
            startIcon={<AddIcon />}
            onClick={handleCreateTask}
            sx={{ mr: 2 }}
          >
            Create Task
          </Button>
          <Button
            variant="outlined"
            startIcon={<ViewListIcon />}
            onClick={handleViewAllTasks}
          >
            View All Tasks
          </Button>
        </Box>
      </Box>

      {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}

      {isLoading ? (
        <Box sx={{ display: 'flex', justifyContent: 'center', my: 4 }}>
          <CircularProgress />
        </Box>
      ) : (
        <Grid container spacing={3}>
          {/* Task Statistics */}
          <Grid item xs={12}>
            <Typography variant="h6" sx={{ mb: 2 }}>
              Task Statistics
            </Typography>
            <Grid container spacing={2}>
              <Grid item xs={6} sm={4} md={2.4}>
                <Paper sx={{ p: 2, textAlign: 'center', height: '100%' }}>
                  <AssignmentIcon color="info" fontSize="large" />
                  <Typography variant="h6">{totalTasks}</Typography>
                  <Typography variant="body2">Total Tasks</Typography>
                </Paper>
              </Grid>
              <Grid item xs={6} sm={4} md={2.4}>
                <Paper sx={{ p: 2, textAlign: 'center', bgcolor: '#f5f5f5', height: '100%' }}>
                  <PendingIcon color="action" fontSize="large" />
                  <Typography variant="h6">{todoTasks}</Typography>
                  <Typography variant="body2">To Do</Typography>
                </Paper>
              </Grid>
              <Grid item xs={6} sm={4} md={2.4}>
                <Paper sx={{ p: 2, textAlign: 'center', bgcolor: '#e3f2fd', height: '100%' }}>
                  <PendingIcon color="primary" fontSize="large" />
                  <Typography variant="h6">{inProgressTasks}</Typography>
                  <Typography variant="body2">In Progress</Typography>
                </Paper>
              </Grid>
              <Grid item xs={6} sm={4} md={2.4}>
                <Paper sx={{ p: 2, textAlign: 'center', bgcolor: '#e8f5e9', height: '100%' }}>
                  <CheckCircleIcon color="success" fontSize="large" />
                  <Typography variant="h6">{completedTasks}</Typography>
                  <Typography variant="body2">Completed</Typography>
                </Paper>
              </Grid>
              <Grid item xs={6} sm={4} md={2.4}>
                <Paper sx={{ p: 2, textAlign: 'center', bgcolor: '#ffebee', height: '100%' }}>
                  <CancelIcon color="error" fontSize="large" />
                  <Typography variant="h6">{cancelledTasks}</Typography>
                  <Typography variant="body2">Cancelled</Typography>
                </Paper>
              </Grid>
            </Grid>
          </Grid>

          {/* Recent Tasks */}
          <Grid item xs={12} md={8}>
            <Typography variant="h6" sx={{ mb: 2 }}>
              Recent Tasks
            </Typography>
            {recentTasks.length === 0 ? (
              <Paper sx={{ p: 3, textAlign: 'center' }}>
                <Typography>No tasks found</Typography>
                <Button
                  variant="contained"
                  startIcon={<AddIcon />}
                  onClick={handleCreateTask}
                  sx={{ mt: 2 }}
                >
                  Create your first task
                </Button>
              </Paper>
            ) : (
              <Grid container spacing={2}>
                {recentTasks.map((task) => (
                  <Grid item xs={12} key={task.id}>
                    <Card>
                      <CardContent>
                        <Typography variant="h6" component="div">
                          {task.title}
                        </Typography>
                        <Box sx={{ display: 'flex', gap: 1, mt: 1 }}>
                          <Typography variant="body2" color="text.secondary">
                            Status: {task.status}
                          </Typography>
                          <Typography variant="body2" color="text.secondary">
                            Priority: {task.priority}
                          </Typography>
                        </Box>
                      </CardContent>
                      <CardActions>
                        <Button
                          size="small"
                          onClick={() => navigate(`/tasks/${task.id}`)}
                        >
                          View Details
                        </Button>
                      </CardActions>
                    </Card>
                  </Grid>
                ))}
              </Grid>
            )}
          </Grid>

          {/* Categories */}
          <Grid item xs={12} md={4}>
            <Typography variant="h6" sx={{ mb: 2 }}>
              Your Categories
            </Typography>
            <Paper sx={{ p: 2 }}>
              {categories.length === 0 ? (
                <Box sx={{ textAlign: 'center' }}>
                  <Typography>No categories found</Typography>
                  <Button
                    variant="outlined"
                    onClick={() => navigate('/categories')}
                    sx={{ mt: 2 }}
                  >
                    Manage Categories
                  </Button>
                </Box>
              ) : (
                <>
                  <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1, mb: 2 }}>
                    {categories.map((category) => (
                      <Paper
                        key={category.id}
                        sx={{
                          px: 2,
                          py: 1,
                          borderRadius: 2,
                          bgcolor: '#f5f5f5',
                        }}
                      >
                        {category.name}
                      </Paper>
                    ))}
                  </Box>
                  <Button
                    fullWidth
                    variant="outlined"
                    onClick={() => navigate('/categories')}
                  >
                    Manage Categories
                  </Button>
                </>
              )}
            </Paper>
          </Grid>
        </Grid>
      )}
    </Box>
  );
};

export default DashboardPage;