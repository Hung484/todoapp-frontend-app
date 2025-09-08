import { useEffect } from 'react';
import { Formik, Form, Field, FormikHelpers } from 'formik';
import * as Yup from 'yup';
import {
  Box,
  TextField,
  Button,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Chip,
  FormHelperText,
  CircularProgress,
  Stack,
} from '@mui/material';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import { format, isBefore, startOfDay } from 'date-fns';
import { TaskPriority } from '../../models/Task';
import { useCategoryStore } from '../../store/categoryStore';

interface TaskFormValues {
  title: string;
  description: string;
  dueDate: Date | null;
  priority: TaskPriority;
  categoryIds: number[];
  reminderAt: Date | null;
}

interface TaskFormProps {
  initialValues: TaskFormValues;
  onSubmit: (values: TaskFormValues) => Promise<void>;
  isSubmitting: boolean;
}

const validationSchema = Yup.object({
  title: Yup.string()
    .required('Task title cannot be empty')
    .max(100, 'Task title cannot exceed 100 characters'),
  description: Yup.string().max(500, 'Description cannot exceed 500 characters'),
  dueDate: Yup.date().nullable()
    .test('is-future', 'Due date cannot be in the past', 
      (value) => !value || !isBefore(startOfDay(value), startOfDay(new Date()))),
  priority: Yup.string().required('Priority must be selected'),
  categoryIds: Yup.array().of(Yup.number()),
  reminderAt: Yup.date().nullable()
    .test('is-future', 'Reminder time cannot be in the past',
      (value) => !value || !isBefore(value, new Date()))
    .test('before-due-date', 'Reminder must be before due date',
      function (value) {
        const { dueDate } = this.parent;
        if (!value || !dueDate) return true;
        return !isBefore(dueDate, value);
      }),
});

const TaskForm: React.FC<TaskFormProps> = ({
  initialValues,
  onSubmit,
  isSubmitting,
}) => {
  const { categories, fetchCategories } = useCategoryStore();

  useEffect(() => {
    fetchCategories();
  }, [fetchCategories]);

  const handleSubmit = async (
    values: TaskFormValues,
    { setSubmitting }: FormikHelpers<TaskFormValues>
  ) => {
    try {
      await onSubmit(values);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Formik
      initialValues={initialValues}
      validationSchema={validationSchema}
      onSubmit={handleSubmit}
      enableReinitialize
    >
      {({ values, errors, touched, setFieldValue }) => (
        <Form>
          <Stack spacing={2}>
            <Field
              as={TextField}
              fullWidth
              name="title"
              label="Task Title"
              error={touched.title && !!errors.title}
              helperText={touched.title && errors.title}
            />

            <Field
              as={TextField}
              fullWidth
              name="description"
              label="Description"
              multiline
              rows={4}
              error={touched.description && !!errors.description}
              helperText={touched.description && errors.description}
            />

            <DatePicker
              label="Due Date"
              value={values.dueDate}
              onChange={(date) => setFieldValue('dueDate', date)}
              slotProps={{
                textField: {
                  fullWidth: true,
                  error: touched.dueDate && !!errors.dueDate,
                  helperText: touched.dueDate && errors.dueDate,
                }
              }}
            />

            <FormControl fullWidth error={touched.priority && !!errors.priority}>
              <InputLabel>Priority</InputLabel>
              <Field
                as={Select}
                name="priority"
                label="Priority"
              >
                <MenuItem value={TaskPriority.LOW}>Low</MenuItem>
                <MenuItem value={TaskPriority.MEDIUM}>Medium</MenuItem>
                <MenuItem value={TaskPriority.HIGH}>High</MenuItem>
              </Field>
              {touched.priority && errors.priority && (
                <FormHelperText>{errors.priority}</FormHelperText>
              )}
            </FormControl>

            <FormControl fullWidth>
              <InputLabel>Categories</InputLabel>
              <Field
                as={Select}
                name="categoryIds"
                label="Categories"
                multiple
                renderValue={(selected: number[]) => (
                  <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
                    {selected.map((categoryId) => {
                      const category = categories.find(c => c.id === categoryId);
                      return category ? (
                        <Chip key={category.id} label={category.name} />
                      ) : null;
                    })}
                  </Box>
                )}
              >
                {categories.map((category) => (
                  <MenuItem key={category.id} value={category.id}>
                    {category.name}
                  </MenuItem>
                ))}
              </Field>
            </FormControl>

            <DatePicker
              label="Reminder Date & Time"
              value={values.reminderAt}
              onChange={(date) => setFieldValue('reminderAt', date)}
              slotProps={{
                textField: {
                  fullWidth: true,
                  error: touched.reminderAt && !!errors.reminderAt,
                  helperText: touched.reminderAt && errors.reminderAt,
                }
              }}
            />

            <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: 2, mt: 2 }}>
              <Button
                type="submit"
                variant="contained"
                color="primary"
                disabled={isSubmitting}
              >
                {isSubmitting ? <CircularProgress size={24} /> : 'Save Task'}
              </Button>
            </Box>
          </Stack>
        </Form>
      )}
    </Formik>
  );
};

export default TaskForm;