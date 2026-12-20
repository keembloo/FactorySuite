import React from 'react';
import { useState, useEffect } from 'react';
import {getRoutingProcesses, getActiveRouting, saveRouting, getRegisteredRoutingProductIds} from '../../api/routingApi';
import { getWorkCenterList } from '../../api/workCenterApi';
import { getProductList} from '../../api/productApi';
import './ProcessFlow.css';
import '../Page.css';
import Pagination from '@mui/material/Pagination';
import useStore from '../../store/useStore';
import ProcessFlowModal from './ProcessFlowModal'

// 공정 순서
function ProcessFlow(){
    const [key, setKey] = useState('productName');
    const [keyword, setKeyword] = useState('');
    const [searchedKeyword, setSearchedKeyword] = useState('');
    const [routingFilter, setRoutingFilter] = useState('ALL');
    const [list, setList] = useState([]);
    const [open, setOpen] = useState(false);
    const count = useStore(s => s.count);
    const increase = useStore(s => s.increase);
    const [selectedProcess, setSelectedProcess] = useState(null);
    const [inspectionYn, setInspectionYn] = useState('');   // 검수여부 Y, N
    const [useYn, setUseYn] = useState(''); // 사용여부

    const [selectedProduct, setSelectedProduct] = useState(null); // 제품
    const [productList, setProductList] = useState([]); // 제품 리스트
    const [registeredProductIds, setRegisteredProductIds] = useState([]);
    const [workCentersByProcessId, setWorkCentersByProcessId] = useState({});
    const [selectedProductId, setSelectedProductId] = useState(null);

    const [processList, setProcessList] = useState([]); // 공정정의에 등록된 전체 공정 리스트
    const [flowList, setFlowList] = useState([]); // 선택된 제품의 공정 리스트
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

    // 화면에 처음 진입할 때 제품 목록과 생산경로 등록 제품을 조회
    useEffect(() => {
        fetchProductList();
        fetchRegisteredProducts();
    }, []);


    // 제품 검색 기능후 필터링된 제품 목록 화면 보여주기
    const filteredProductList = productList.filter((product) => {
        const matchesName = product.productName
            ?.toLowerCase()
            .includes(searchedKeyword.trim().toLowerCase());
        const isRegistered = registeredProductIds.includes(product.productId);
        const matchesRoutingStatus = routingFilter === 'ALL'
            || (routingFilter === 'REGISTERED' && isRegistered)
            || (routingFilter === 'UNREGISTERED' && !isRegistered);

        return matchesName && matchesRoutingStatus;
    });

    const flowProcessIds = flowList.map((process) => process.processId).join(',');

    // 공정 순서가 바뀌면 각 공정에 연결 가능한 작업장 목록 재조회
    useEffect(() => {
        const processIds = [...new Set(flowProcessIds.split(',').filter(Boolean))];
        if (processIds.length === 0) {
            setWorkCentersByProcessId({});
            return;
        }

        Promise.all(processIds.map((processId) =>
            getWorkCenterList(processId)
                .then((res) => [processId, Array.isArray(res.data) ? res.data : []])
                .catch((err) => {
                    console.error(`공정 ${processId} 작업장 조회 실패:`, err);
                    return [processId, []];
                })
        )).then((entries) => setWorkCentersByProcessId(Object.fromEntries(entries)));
    }, [flowProcessIds]);


    // 검색 버튼을 누르면 입력한 제품명으로 재품 목록 조회
    const productSearch = (e) => {
        e.preventDefault();
        setSearchedKeyword(keyword);
    };

    // 제품 전체 목록 조회 함수
    const fetchProductList = () => {
        console.log("제품 리스트 조회 실행");

        getProductList()
            .then(res => {
                console.log("제품 리스트:", res.data);
                setProductList(res.data);
            })
            .catch(err => console.error(err));
    };

    // 생산경로 등록 상태 필터에 사용할 제품 ID 목록 조회
    const fetchRegisteredProducts = () => {
        getRegisteredRoutingProductIds()
            .then((res) => {
                setRegisteredProductIds(Array.isArray(res.data) ? res.data : []);
            })
            .catch((err) => console.error('생산경로 등록 제품 조회 실패:', err));
    };


    // 제품을 선택 후 전체 공정과 해당 제품의 이미 등록된 생산경로를 조회
    const handleSelectProduct = (productId,productName) =>{
        console.log("함수 실행",productId);
        setSelectedProduct(productName); // 선택된 제품 저장
        setSelectedProductId(productId);
        setProcessList([]); // 조회하는 동안 이전 제품 공정이 남지 않도록 비움
        setFlowList([]);

        //모든 공정 호출
        getRoutingProcesses()
            .then(res => {
                setProcessList(Array.isArray(res.data) ? res.data : [])
            })
            .catch(err => console.error('전체 공정 조회 실패 : ',err));

        //선택제품 공정순서 호출
        getActiveRouting(productId)
            .then((res) => {
                setFlowList(Array.isArray(res.data?.steps) ? res.data.steps : []);
            })
            .catch((err) => {
                console.error('선택 제품 공정순서 조회 실패:', err);
            });
    }



    // 모든 공정 중 현재 제품 순서에 아직 추가되지 않은 공정만 표시
    const availableProcessList = processList.filter(
        (process) => !flowList.some(
            (flow) => String(flow.processId) === String(process.processId)
        )
    );

    // 선택 가능한 공정을 현재 제품 생산경로의 마지막 순서에 추가
    const addProcessToFlow = (process) => {
        console.log("+ 버튼 클릭 process=====>",process);
        console.log("+ 버튼 클릭 flowList=====>",flowList);

        setFlowList((current) => {
            console.log("aaaaa current => ",current);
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

    // 선택된 공정을 제품 생산경로 화면에서 제거
    const removeProcessFromFlow = (processId) => {
        setFlowList((current) =>
            current.filter((item) => item.processId !== processId)
        );
    };

    // 공정 작업장 선택값을 flowList에 바인딩
    const updateFlowWorkCenter = (processId, workCenterId) => {
        const workCenter = (workCentersByProcessId[processId] ?? [])
            .find((item) => String(item.workCenterId) === workCenterId);
        setFlowList((current) => current.map((item) =>
            item.processId === processId
                ? { ...item, workCenterId: workCenterId ? Number(workCenterId) : null, workCenterName: workCenter?.workCenterName ?? '' }
                : item
        ));
    };

    // 드래그한 공정을 놓은 위치로 이동하고 공정 순서를 갱신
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


    // 판매 상태별 제품 목록을 그리는 보조 렌더링 함수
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


    // 페이징 처리
    const onPageSelect = (e , value ) =>{
        console.log(value);
        pageInfo.page = value; // 클릭한 페이지번호로 변경
        setPageInfo({ ...pageInfo });   // 새로고침 [ 상태변수의 주소값이 바뀌면 재랜더링 ]
    }

    // 선택된 제품의 공정 순서 저장
    const handleFlowSave = async ()=>{
        if (!selectedProductId) return;
        // 작업장 선택 확인
        if (flowList.some((process) => !process.workCenterId)) {
            window.alert('작업장을 선택해주세요');
            return;
        }

        const steps = flowList.map((process, index) => ({
            processId: process.processId,
            processCode: process.processCode,
            processOrder: index + 1,
            standardTime: process.standardTime ?? 0,
            useYn: 'Y',
            workCenterId: process.workCenterId,
        }));

        try {
            await saveRouting(selectedProductId, { steps });
            window.alert('제품 생산경로가 저장되었습니다.');
            fetchRegisteredProducts();
            loadProductProcesses(selectedProductId);
        } catch (err) {
            console.error('제품 생산경로 저장 실패:', err);
            window.alert('제품 생산경로 저장에 실패했습니다.');
        }
    }

    // 공정순서 조회
    const loadProductProcesses = (productId) => {
        setProcessList([]);
        setFlowList([]);

        // 전체 공정 목록
        getRoutingProcesses()
            .then((res) => {
                setProcessList(Array.isArray(res.data) ? res.data : []);
            })
            .catch((err) => {
                console.error('전체 공정 조회 실패:', err);
            });

        // 선택 제품의 저장된 공정순서
        getActiveRouting(productId)
            .then((res) => {
                setFlowList(Array.isArray(res.data?.steps) ? res.data.steps : []);
            })
            .catch((err) => {
                console.error('제품 공정순서 조회 실패:', err);
            });
    };


    // 초기화 버튼
    const handleFlowReset = () => {
        if (!selectedProductId) return;

        loadProductProcesses(selectedProductId);
    };

    return(
        <div className="flowContainer">

            <div className="page-header">
                <h2>공정순서 관리</h2>
            </div>

            {/* 전체 영역 */}
            <div className="flow-body">

                {/* 좌측 - 제품 리스트 */}
                <div className="product-panel">

                    <form className="search-box" onSubmit={productSearch}>
                        <input
                        type="text"
                        placeholder="제품명 검색"
                        value={keyword}
                        onChange={(e) => setKeyword(e.target.value)}
                        />
                        <button type="submit">검색</button>
                    </form>

                    <div className="product-filter-box">
                        <select
                            value={routingFilter}
                            onChange={(e) => setRoutingFilter(e.target.value)}
                            aria-label="공정 등록 상태 필터"
                        >
                            <option value="ALL">전체</option>
                            <option value="UNREGISTERED">공정 미등록</option>
                            <option value="REGISTERED">공정 등록 완료</option>
                        </select>
                    </div>

                    <div className="product-list">
                        {/* 판매중 */}
                        <div className="product-group">
                            <h3 className="product-group-title">판매중</h3>
                        {filteredProductList.filter((p) => p.forSale === 'Y').map((p) => (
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
                            {filteredProductList.filter((p) => p.forSale === 'N').map((p) => (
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
                        {filteredProductList.length === 0 && (
                            <p className="empty-product-list">검색 결과가 없습니다.</p>
                        )}
                    </div>
                </div>

                {/* 우측 - 공정순서 */}
                <div className="flow-panel">

                    {!selectedProduct ? (
                    <div className="empty-box">제품을 선택하세요</div>
                    ) : ( <>
                    <div className="flow-header">
                        <span>선택된 제품: <b>{selectedProduct}</b></span>

                        <div className="flow-header-buttons">
                            <button type="button" className="btn-reset" onClick={handleFlowReset}>
                                초기화
                            </button>
                            <button type="button" onClick={handleFlowSave}>
                                저장
                            </button>
                        </div>
                    </div>

                    {/* 제품 공정 순서 */}
                    <section className="flow-section">
                        <h3 className="flow-section-title">제품 공정 순서 ( {flowList.length} )</h3>
                        <div className="flow-table">
                            <table>
                                <thead>
                                    <tr><th></th><th>순서</th><th>공정코드</th><th>공정명</th><th>품질검사공정여부</th><th>작업장</th><th>제외</th></tr>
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
                                        <td className="drag-handle" title="드래그해서 순서 변경">
                                            ☰
                                        </td>
                                        <td>{index + 1}</td>
                                        <td>{process.processCode}</td>
                                        <td>{process.processName}</td>
                                        <td>{process.inspectionYn}</td>
                                        <td>
                                            <select
                                                className="sub-workcenter-select"
                                                value={process.workCenterId ?? ''}
                                                onChange={(e) => updateFlowWorkCenter(process.processId, e.target.value)}
                                                aria-label={`${process.processName} 작업장`}
                                            >
                                                <option value="">작업장 선택</option>
                                                {(workCentersByProcessId[process.processId] ?? []).map((workCenter) => (
                                                    <option key={workCenter.workCenterId} value={workCenter.workCenterId}>
                                                        {workCenter.workCenterName}
                                                    </option>
                                                ))}
                                            </select>
                                        </td>
                                        <td>
                                            <button
                                                className="btn-remove"
                                                onClick={() => removeProcessFromFlow(process.processId)}
                                            >−</button>
                                        </td>
                                    </tr>
                                ))}
                                {flowList.length === 0 && (
                                    <tr><td colSpan="7" className="empty-row">아래에서 공정을 추가하세요</td></tr>
                                )}
                                </tbody>
                            </table>
                        </div>
                    </section>

                    {/* 모든 공정 순서 */}
                    <section className="process-select-section">
                        <h3 className="flow-section-title">모든 공정 ({availableProcessList.length} / {processList.length})</h3>
                        <div className="flow-table">
                            <table>
                                <thead>
                                    <tr><th>번호</th><th>공정코드</th><th>공정명</th><th>품질검사공정여부</th><th>제외</th></tr>
                                </thead>
                                <tbody>
                                {availableProcessList.length === 0 ? (
                                    <tr>
                                        <td colSpan="5" className="empty-row">추가할 공정이 없습니다</td>
                                    </tr>
                                ) : (
                                    availableProcessList.map((process) => (
                                        <tr key={process.processId}>
                                            <td>{process.processId}</td>
                                            <td>{process.processCode}</td>
                                            <td>{process.processName}</td>
                                            <td>{process.inspectionYn}</td>
                                            <td>
                                                <button
                                                    className="btn-add"
                                                    onClick={() => addProcessToFlow(process)}
                                                >+</button>
                                            </td>
                                        </tr>
                                    ))
                                )}
                                </tbody>
                            </table>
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
