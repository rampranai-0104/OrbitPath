import api from './api';

export const importService = {
  uploadStudentFile: async (file, onUploadProgress = null) => {
    const formData = new FormData();
    formData.append('file', file);

    const response = await api.post('/import/students', formData, {
      headers: {
        'Content-Type': 'multipart/form-data'
      },
      onUploadProgress: (progressEvent) => {
        if (onUploadProgress && progressEvent.total) {
          const percentCompleted = Math.round((progressEvent.loaded * 100) / progressEvent.total);
          onUploadProgress(percentCompleted);
        }
      }
    });

    return response.data;
  }
};

export default importService;
