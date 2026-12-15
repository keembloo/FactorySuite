import api from './axios';


// 전체 공정 조회
export const getProcessFlow = ( productId ) =>
    api.get('/processFlow/getAll', {
        params: { productId }
    }
);

// 선택상품 공정 조회
export const getSelectProcess = (productId) =>
    api.get('/processFlow/get', {
        params: { productId }
    });

// 공정 등록
export const createProcess = (data) =>
    api.post('/process/post', data);

// 수정
export const putProcess = (data) =>
    api.put('/process/put', data);

// 삭제
export const deleteProcess = (processId) =>
    api.delete(`/process/delete`, {
        params: { processId }
    }
);

// select 선택용 제품목록
export const getProcessList = () =>
    api.get('/process/getlist');
