import { useEffect, useRef, useState, type SetStateAction } from 'react'
import PocketBase from 'pocketbase'

interface DataLinkProps {
  currentTable: string;
}

interface RawChildRecord {
  age: number;
  collectionId: string;
  collectionName: string;
  created: string;
  id: string;
  name: string;
  updated: string;
}

const basic_child: RawChildRecord = {
  age: 0,
  collectionId: '',
  collectionName: '',
  created: '',
  id: '',
  name: '',
  updated: ''
}

interface IndexableChildRecord extends Pick<RawChildRecord, "age" | "name" | "id"> { }
interface VisibleChildRecord extends Pick<RawChildRecord, "age" | "name"> { }

function filter_to_visible(input: RawChildRecord | IndexableChildRecord): VisibleChildRecord {
  return {
    age: input.age,
    name: input.name
  }
}

function filter_to_indexable(input: RawChildRecord): IndexableChildRecord {
  return {
    id: input.id,
    age: input.age,
    name: input.name
  }
}

function DataLink(
  // props: DataLinkProps
) {
  const [, __rerender] = useState(0)
  const [currentRow, setCurrentRow] = useState<string | null>(null)
  function rerender() {
    __rerender(prev => prev + 1)
  }

  const dataRef = useRef<RawChildRecord[]>([])

  const pb = new PocketBase('http://127.0.0.1:8090')

  const get_data = async () => {
    //TODO: Filter this out to reduce mem usage
    const db_children: RawChildRecord[] = pb.collection("children").getFullList({ 'requestKey': null })
      .then(records => { return records })
      .catch(error => { console.log(error); return [] })
    dataRef.current = db_children
    rerender()
  }

  useEffect(() => {
    get_data()
    console.log(Object.keys(filter_to_visible(basic_child)))
  }, [])

  return (
    <>
      <div className="card">
        <button onClick={get_data}>
          Get data
        </button>
        <table>
          <thead>
            <tr>
              {
                Object.keys(filter_to_visible(basic_child)).map(key => <><th>{key}</th></>)
              }
              <th></th>
            </tr>
          </thead>
          <tbody>
            {dataRef.current.map(raw_child => {
              return <>
                <tr>
                  {Object.keys(filter_to_visible(raw_child)).map(key => <><td>{raw_child[key]}</td></>)}
                  <td>
                    {raw_child.id === currentRow
                      ? <PopUpForm child={filter_to_visible(raw_child)} setCurrentRow={setCurrentRow}></PopUpForm >
                      : <button onClick={() => { setCurrentRow(raw_child.id) }}>Edit</button>}
                  </td>
                </tr>
              </>
            })}
          </tbody >
        </table >
      </div >
      <div className="data"></div>
    </>
  )
}

interface PopUpProps {
  child: VisibleChildRecord,
  setCurrentRow: React.Dispatch<SetStateAction<string | null>>,
}

function PopUpForm(props: PopUpProps) {
  const pb = new PocketBase('http://127.0.0.1:8090')
  return <>
    <button onClick={() => { props.setCurrentRow(null) }}>Cancel</button>
    <input type='text' />
    <input type='text' />
  </>
}
export default DataLink
