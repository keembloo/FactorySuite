import React from 'react';
import { useState, useEffect } from 'react';
import { getProcessFlow } from '../../api/processFlowApi';
import { getProductList} from '../../api/productApi';
import './ProcessFlow.css';
import '../Page.css';
import Pagination from '@mui/material/Pagination';
import useStore from '../../store/useStore';
import ProcessFlowModal from './ProcessFlowModal'

function ProcessFlow(){
    const [key, setKey] = useState('productName');
    const [keyword, setKeyword] = useState('');
    const [list, setList] = useState([]);
    const [open, setOpen] = useState(false);
    const count = useStore(s => s.count);
    const increase = useStore(s => s.increase);
    const [selectedProcess, setSelectedProcess] = useState(null);
    const [inspectionYn, setInspectionYn] = useState('');   // 검수여부 Y, N
    const [useYn, setUseYn] = useState(''); // 사용여부
    const [flowList, setFlowList] = useState([]);
    const [selectedProduct, setSelectedProduct] = useState(null); // 제품
    const [productList, setProductList] = useState([]); // 제품 리스트
    const [selectedProductId, setSelectedProductId] = useState(null);
    const [processList, setProcessList] = useState([]); // 공정정의에 등록된 전체 공정
    const [draggedIndex, setDraggedIndex] = useState(null); // 드래그 중인 공정 행 번호

    // 페이징처리 위한 상태변수 전달받은객체
    let [ pageDto , setPageDto ] = useState({
        processDtos : [] ,
        totalPage : 0 ,
        totalCount : 0 ,
    });

    // 페이징처리 위한 페이지 번호 상태변수 전달할 객체
    const [ pageInfo , setPageInfo ] = useState({
        page : 1 , key : 'productName' , keyword : '' , view : 10 , useYn :'' // view 초기값 10
    });

    // 처음 전체조회
    useEffect(() => {
        fetchProductList();
    }, [pageInfo.page, pageInfo.key, pageInfo.keyword, pageInfo.view ]);


    // 검색
    const productSearch = (e) => {
        e.preventDefault();
        setPageInfo(prev => ({
            ...prev,
            page: 1,
            key: key ,
            keyword: keyword
        }));
    };

    // 제품 리스트 조회 함수
    const fetchProductList = () => {
        console.log("제품 리스트 조회 실행");

        getProductList(pageInfo.page, pageInfo.key, pageInfo.keyword, pageInfo.view)
            .then(res => {
                console.log("제품 리스트:", res.data);
                setProductList(res.data);
            })
            .catch(err => console.error(err));
    };


    // 제품 선택시 공정 호출
    const handleSelectProduct = (productId,productName) =>{
        console.log("함수 실행",productId);
        setSelectedProduct(productName); // 선택된 제품 저장
        setSelectedProductId(productId);
        setFlowList([]); // 조회하는 동안 이전 제품 공정이 남지 않도록 비움

        getProcessFlow(productId)
            .then(res => {

                setFlowList(Array.isArray(res.data) ? res.data : [])
                //setProductList(res.data);
            })
            .catch(err => console.error('제품 공정순서 조회 실패 : ',err));
    }

    // 전체 공정 중 현재 제품 순서표에 없는 공정만 아래에 표시
    const availableProcessList = processList.filter(
        (process) =>
            !flowList.some(
                (flow) => String(flow.processId) === String(process.processId)
            )
    );

    // 아래 공정 선택영역에서 + 버튼을 누르면 순서표 끝에 추가
    const addProcessToFlow = (process) => {
        setFlowList((current) => {
            // 이미 순서표에 있는 공정은 중복 추가하지 않음
            if (current.some((item) => item.processId === process.processId)) {
                return current;
            }

            return [
                ...current,
                {
                    ...process,
                    standardTime: process.standardTime ?? 0,
                },
            ];
        });
    };

// 위 공정순서표에서 - 버튼을 누르면 목록에서 제외
// 선택영역은 flowList에 없는 공정으로 자동 구성되므로 다시 나타남
    const removeProcessFromFlow = (processId) => {
        setFlowList((current) =>
            current.filter((item) => item.processId !== processId)
        );
    };

// 드래그한 행을 놓은 위치로 이동
    const moveFlowItem = (fromIndex, toIndex) => {
        if (fromIndex === null || fromIndex === toIndex) return;

        setFlowList((current) => {
            const next  = [...current];
            const [moved] = next.splice(fromIndex, 1);
            next.splice(toIndex, 0, moved);
            return next;

        });

        setDraggedIndex(null);
    };


    const renderProductGroup = (saleYn, title) => (
        <div className="product-group">
            <h3 className="product-group-title">{title}</h3>
            {productList
                .filter((product) => product.forSale === saleYn)
                .map((product) => (
                    <div
                        key={product.productId}
                        className={`product-item ${
                            String(selectedProductId) === String(product.productId)
                                ? 'active'
                                : ''
                        }`}
                        onClick={() =>
                            handleSelectProduct(product.productId, product.productName)
                        }
                    >
                        {product.productName}
                    </div>
                ))}
        </div>
    );

   //등록 버튼 클릭시 핸들러
    const handleOpenRegister = () => {
        setSelectedProcess(null); // 수정 데이터를 비우고
        setOpen(true);             // 모달 열기
    };

    //수정 버튼 클릭 핸들러 (item 데이터를 인자로 받음)
    const handleOpenUpdate = (item) => {
        setSelectedProcess(item); // 클릭한 행의 데이터를 저장하고
        setOpen(true);             // 모달 열기
    };

    //  저장/수정 처리 함수
    const handleSaveOrUpdate = async (formData) => {
        if (selectedProcess) {
            // 수정 모드
            console.log("수정 실행", formData);
            await putProcess(formData);
        } else {
            // 등록 모드
            console.log("등록 실행", formData);
            await createProcess(formData);
        }
        setOpen(false);
        fetchProcess();
    };

    // 제품 (삭제)판매 상태 함수
    const processDelete = (processId)=>{
        console.log("공정삭제");
        if(window.confirm('정말 삭제 하시겠습니까.')) {

            deleteProcess(processId)
            .then(res =>
                {console.log(res.data);
                  setPageDto(res.data);
                fetchProcess();})
            .catch(err => console.error(err));
        }
    }

    const onPageSelect = (e , value ) =>{
        console.log(value);
        pageInfo.page = value; // 클릭한 페이지번호로 변경
        setPageInfo({ ...pageInfo });   // 새로고침 [ 상태변수의 주소값이 바뀌면 재랜더링 ]
    }

    const handleFlowSave = ()=>{
        console.log("등록 실행");
        console.log('저장할 제품 ID:', selectedProductId);
        console.log('저장할 공정순서:', flowList);
    }



    return(
        <div className="flowContainer">

            <div className="page-header">
                <h2>공정순서 관리</h2>
            </div>

            {/* 전체 영역 */}
            <div className="flow-body">

                {/* 좌측 - 제품 리스트 */}
                <div className="product-panel">

                    <div className="search-box">
                        <input
                        type="text"
                        placeholder="제품명 검색"
                        value={keyword}
                        onChange={(e) => setKeyword(e.target.value)}
                        />
                        <button onClick={productSearch}>검색</button>
                    </div>

                    <div className="product-list">
                        {/* 판매중 */}
                        <div className="product-group">
                            <h3 className="product-group-title">판매중</h3>
                        {productList?.filter((p) => p.forSale == 'Y').map((p) => (
                            <div
                            key={p.productId}
                            className={`product-item ${
                            selectedProductId === p.productId ? 'active' : ''
                            }`}
                            onClick={()=>handleSelectProduct(p.productId,p.productName)}
                            >
                            {p.productName}
                            </div>
                        ))}
                        </div>

                        {/* 판매종료 */}
                        <div className="product-group">
                            <h3 className="product-group-title">판매종료</h3>
                            {productList?.filter((p) => p.forSale == 'N').map((p) => (
                                <div
                                    key={p.productId}
                                    className={`product-item ${
                                        selectedProductId == p.productId ? 'active' : ''
                                    }`}
                                    onClick={()=>handleSelectProduct(p.productId,p.productName)}
                                >
                                    {p.productName}
                                </div>
                            ))}
                        </div>
                    </div>
                </div>

                {/* 우측 - 공정순서 */}
                <div className="flow-panel">

                    {!selectedProduct ? (
                    <div className="empty-box">제품을 선택하세요</div>
                    ) : ( <>
                    <div className="flow-header">
                        선택된 제품: <b>{selectedProduct}</b>
                        <button onClick={handleFlowSave}>저장 </button>
                    </div>

                    <section className="flow-section">
                        <h3 className="flow-section-title">공정순서</h3>
                        <div className="flow-table">
                            <table>
                                <thead>
                                <tr><th>순서</th><th>공정명</th><th>표준시간</th><th>제외</th></tr>
                                </thead>
                                <tbody>
                                {flowList.map((process, index) => (
                                    <tr
                                        key={process.processId ?? index}
                                        draggable
                                        className={draggedIndex === index ? 'dragging' : ''}
                                        onDragStart={() => setDraggedIndex(index)}
                                        onDragOver={(e) => e.preventDefault()}
                                        onDrop={() => moveFlowItem(draggedIndex, index)}
                                        onDragEnd={() => setDraggedIndex(null)}
                                    >

                                        <td>{index + 1}</td>
                                        <td>{process.processName}</td>
                                        <td>{process.standardTime ?? 0}</td>
                                        <td>
                                            <button
                                                className="btn-remove"
                                                onClick={() => removeProcessFromFlow(process.processId)}
                                            >−</button>
                                        </td>
                                    </tr>
                                ))}
                                {flowList.length === 0 && (
                                    <tr><td colSpan="4" className="empty-row">아래에서 공정을 추가하세요</td></tr>
                                )}
                        </tbody>
                    </table>
                </div>
                    </section>


                            <section className="process-select-section">
                                <h3 className="flow-section-title">공정 선택</h3>
                                <div className="process-select-list">
                                    {availableProcessList.map((process) => (
                                        <div className="process-select-item" key={process.processId}>
                                            <span>{process.processName}</span>
                                            <button className="btn-add" onClick={() => addProcessToFlow(process)}>+</button>
                                        </div>
                                    ))}
                                    {availableProcessList.length === 0 && (
                                        <div className="empty-row">추가할 공정이 없습니다</div>
                                    )}
                                </div>
                            </section>
                        </>
                    )}
                </div>
            </div>
        </div>




    );

}

export default ProcessFlow;