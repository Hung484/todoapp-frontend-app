import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  List,
  ListItem,
  ListItemText,
  ListItemIcon,
  ListItemButton,
  IconButton,
  Chip,
  Typography,
  Box,
  Menu,
  MenuItem,
  Divider,
  Paper,
} from '@mui/material';
import {
  CheckCircle as CheckCircleIcon,
  RadioButtonUnchecked as RadioButtonUncheckedIcon,
  MoreVert as MoreVertIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  PlayArrow as PlayArrowIcon,
  Pause as PauseIcon,
  Cancel as CancelIcon,
  Flag as FlagIcon,
} from '@mui/icons-material';
import { format } from 'date-fns';
import { Task, TaskPriority, TaskStatus } from '../../models/Task';

interface TaskListProps {
  tasks: Task[];
  onStatusChange: (taskId: number, status: TaskStatus) => Promise<void>;
  onDeleteTask: (taskId: number) => Promise<void>;
}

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

const getStatusIcon = (status: TaskStatus) => {
  switch (status) {
    case TaskStatus.COMPLETED:
      return <CheckCircleIcon color="success" />;
    case TaskStatus.IN_PROGRESS:
      return <PlayArrowIcon color="primary" />;
    case TaskStatus.CANCELLED:
      return <CancelIcon color="error" />;
    case TaskStatus.TODO:
    default:
      return <RadioButtonUncheckedIcon />;
  }
};

const TaskList: React.FC<TaskListProps> = ({ tasks, onStatusChange, onDeleteTask }) => {
  const navigate = useNavigate();
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const [selectedTaskId, setSelectedTaskId] = useState<number | null>(null);

  const handleMenuOpen = (event: React.MouseEvent<HTMLElement>, taskId: number) => {
    setAnchorEl(event.currentTarget);
    setSelectedTaskId(taskId);
  };

  const handleMenuClose = () => {
    setAnchorEl(null);
    setSelectedTaskId(null);
  };

  const handleViewTask = (taskId: number) => {
    navigate(`/tasks/${taskId}`);
  };

  const handleEditTask = (taskId: number) => {
    navigate(`/tasks/${taskId}/edit`);
    handleMenuClose();
  };

  const handleDeleteTask = async (taskId: number) => {
    await onDeleteTask(taskId);
    handleMenuClose();
  };

  const handleStatusChange = async (taskId: number, status: TaskStatus) => {
    await onStatusChange(taskId, status);
    handleMenuClose();
  };

  if (tasks.length === 0) {
    return (
      <Paper sx={{ p: 2, textAlign: 'center' }}>
        <Typography variant="body1">No tasks found</Typography>
      </Paper>
    );
  }

  return (
    <List sx={{ width: '100%', bgcolor: 'background.paper' }}>
      {tasks.map((task) => (
        <Paper key={task.id} sx={{ mb: 2, overflow: 'hidden' }}>
          <ListItem
            secondaryAction={
              <IconButton
                edge="end"
                aria-label="task actions"
                onClick={(e) => handleMenuOpen(e, task.id)}
              >
                <MoreVertIcon />
              </IconButton>
            }
            disablePadding
          >
            <ListItemButton onClick={() => handleViewTask(task.id)}>
              <ListItemIcon>{getStatusIcon(task.status)}</ListItemIcon>
              <ListItemText
                primary={
                  <Typography
                    variant="subtitle1"
                    sx={{
                      textDecoration:
                        task.status === TaskStatus.COMPLETED || task.status === TaskStatus.CANCELLED
                          ? 'line-through'
                          : 'none',
                    }}
                  >
                    {task.title}
                  </Typography>
                }
                secondary={
                  <Box sx={{ mt: 1 }}>
                    {task.description && (
                      <Typography
                        variant="body2"
                        color="text.secondary"
                        sx={{
                          mb: 1,
                          display: '-webkit-box',
                          overflow: 'hidden',
                          WebkitBoxOrient: 'vertical',
                          WebkitLineClamp: 2,
                        }}
                      >
                        {task.description}
                      </Typography>
                    )}
                    <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
                      <Chip
                        size="small"
                        label={task.priority}
                        color={getPriorityColor(task.priority) as any}
                      />
                      {task.dueDate && (
                        <Chip
                          size="small"
                          label={`Due: ${format(new Date(task.dueDate), 'MMM d, yyyy')}`}
                          variant="outlined"
                        />
                      )}
                      {task.categories?.map((category) => (
                        <Chip
                          key={category.id}
                          size="small"
                          label={category.name}
                          variant="outlined"
                        />
                      ))}
                    </Box>
                  </Box>
                }
              />
            </ListItemButton>
          </ListItem>
        </Paper>
      ))}

      <Menu
        anchorEl={anchorEl}
        open={Boolean(anchorEl)}
        onClose={handleMenuClose}
        PaperProps={{
          elevation: 0,
          sx: {
            overflow: 'visible',
            filter: 'drop-shadow(0px 2px 8px rgba(0,0,0,0.32))',
            mt: 1.5,
          },
        }}
      >
        {selectedTaskId && (
          <>
            <MenuItem onClick={() => handleEditTask(selectedTaskId)}>
              <EditIcon fontSize="small" sx={{ mr: 1 }} />
              Edit
            </MenuItem>
            <MenuItem onClick={() => handleDeleteTask(selectedTaskId)}>
              <DeleteIcon fontSize="small" sx={{ mr: 1 }} />
              Delete
            </MenuItem>
            <Divider />
            <MenuItem
              onClick={() =>
                handleStatusChange(selectedTaskId, TaskStatus.TODO)
              }
            >
              <RadioButtonUncheckedIcon fontSize="small" sx={{ mr: 1 }} />
              To Do
            </MenuItem>
            <MenuItem
              onClick={() =>
                handleStatusChange(selectedTaskId, TaskStatus.IN_PROGRESS)
              }
            >
              <PlayArrowIcon fontSize="small" sx={{ mr: 1 }} />
              In Progress
            </MenuItem>
            <MenuItem
              onClick={() =>
                handleStatusChange(selectedTaskId, TaskStatus.COMPLETED)
              }
            >
              <CheckCircleIcon fontSize="small" sx={{ mr: 1 }} />
              Completed
            </MenuItem>
            <MenuItem
              onClick={() =>
                handleStatusChange(selectedTaskId, TaskStatus.CANCELLED)
              }
            >
              <CancelIcon fontSize="small" sx={{ mr: 1 }} />
              Cancelled
            </MenuItem>
          </>
        )}
      </Menu>
    </List>
  );
};

export default TaskList;